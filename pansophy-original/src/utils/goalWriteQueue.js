// Serialized, retry-aware persistence queue for development goal writes.
//
// Pure JS (no React) so it can be unit-tested with `node --test`.
// Used by screens that mutate goal fields live (progress, reflection, toggles).
//
// Contracts:
//   - Writes for each goal id are serialized (at most one in flight per id).
//   - The newest desired value is never discarded by an older failed request:
//     on failure we keep `desired` and schedule a capped-backoff retry (or
//     surface a manual Retry once retries are exhausted). `desired` is only
//     cleared once the server acknowledges the exact snapshot we sent.
//   - "retrying" status is emitted only while a retry is actually scheduled.
//   - "saved" is emitted only after the latest revision is acknowledged.
//   - Rapid changes coalesce into a single in-flight request per id.
//   - A `beforeunload` guard warns if there is any unacknowledged change.
//   - `destroy()` clears all pending timers so it is safe to call on unmount.
export function createGoalWriteQueue({ update, onStatus = undefined, maxRetries = 5, baseDelay = 400, maxBackoff = 8000 }) {
  const desired = new Map();      // id -> { patch, revision }
  const retryTimers = new Map();  // id -> setTimeout handle for a scheduled retry
  const savedTimers = new Map();  // id -> setTimeout handle to clear the "saved" label
  const retryCount = new Map();   // id -> attempts so far in the current failure chain
  const processing = new Map();   // id -> boolean (a drain is running)
  const errored = new Set();      // ids that exhausted retries and need a manual Retry
  const waiters = new Map();      // id -> promises waiting for a specific revision
  const statuses = new Map();     // id -> latest status, replayed to new subscribers
  const subscribers = new Set();
  let nextRevision = 0;
  let stopped = false;
  let beforeUnloadBound = false;

  const emit = (id, status) => {
    if (status === undefined) statuses.delete(id);
    else statuses.set(id, status);
    if (onStatus) onStatus(id, status);
    subscribers.forEach((listener) => listener(id, status));
  };

  const asError = (error) => (
    error instanceof Error ? error : new Error('The goal could not be saved.')
  );

  const settleWaitersThrough = (id, revision) => {
    const current = waiters.get(id) || [];
    const pending = [];
    current.forEach((waiter) => {
      if (waiter.revision <= revision) waiter.resolve({ id, revision: waiter.revision });
      else pending.push(waiter);
    });
    if (pending.length) waiters.set(id, pending);
    else waiters.delete(id);
  };

  const rejectWaiters = (id, error) => {
    const current = waiters.get(id) || [];
    waiters.delete(id);
    current.forEach((waiter) => waiter.reject(asError(error)));
  };

  function onBeforeUnload(event) {
    if (desired.size > 0) {
      event.preventDefault();
      event.returnValue = 'You have unsaved changes that have not finished saving.';
      return event.returnValue;
    }
    return undefined;
  }

  const bindBeforeUnload = () => {
    if (typeof window === 'undefined' || beforeUnloadBound) return;
    window.addEventListener('beforeunload', onBeforeUnload, { capture: true });
    beforeUnloadBound = true;
  };
  const maybeUnbindBeforeUnload = () => {
    if (typeof window === 'undefined' || !beforeUnloadBound) return;
    if (desired.size === 0) {
      window.removeEventListener('beforeunload', onBeforeUnload, { capture: true });
      beforeUnloadBound = false;
    }
  };

  const clearSavedTimer = (id) => {
    if (savedTimers.has(id)) { clearTimeout(savedTimers.get(id)); savedTimers.delete(id); }
  };
  const scheduleSavedClear = (id) => {
    clearSavedTimer(id);
    savedTimers.set(id, setTimeout(() => { savedTimers.delete(id); emit(id, undefined); }, 1500));
  };

  const drain = async (id) => {
    while (desired.has(id) && !stopped) {
      const snapshot = desired.get(id);
      try {
        await update(id, { ...snapshot.patch, updated_at: new Date().toISOString() });
        if (stopped) return;
        settleWaitersThrough(id, snapshot.revision);
        // Only clear/ack if no newer change arrived during the request.
        if (desired.get(id)?.revision === snapshot.revision) {
          desired.delete(id);
          retryCount.delete(id);
          errored.delete(id);
          clearSavedTimer(id);
          emit(id, 'saved');
          scheduleSavedClear(id);
          maybeUnbindBeforeUnload();
          return;
        }
        // Newer desired arrived during the request → loop and send it.
        retryCount.set(id, 0);
      } catch (error) {
        if (stopped) return;
        // A successful goal deletion can intentionally discard this queue entry
        // while an update request is still in flight. Do not resurrect retries.
        if (!desired.has(id)) {
          maybeUnbindBeforeUnload();
          return;
        }
        const count = (retryCount.get(id) || 0) + 1;
        retryCount.set(id, count);
        if (count <= maxRetries) {
          emit(id, 'retrying');
          const delay = Math.min(baseDelay * 2 ** (count - 1), maxBackoff);
          const timer = setTimeout(() => {
            retryTimers.delete(id);
            processing.set(id, true);
            emit(id, 'saving');
            drain(id).catch(() => {}).finally(() => {
              processing.set(id, false);
              if (desired.has(id) && !retryTimers.has(id) && !errored.has(id)) start(id);
            });
          }, delay);
          retryTimers.set(id, timer);
        } else {
          // Retries exhausted: keep `desired` so a manual Retry can still send it,
          // but stop auto-retrying.
          errored.add(id);
          emit(id, 'error');
          rejectWaiters(id, error);
        }
        return;
      }
    }
  };

  const start = (id) => {
    if (stopped) return;
    if (processing.get(id)) return;     // a drain for this id is already running
    if (retryTimers.has(id)) return;    // waiting on a scheduled retry
    if (errored.has(id)) return;        // needs an explicit Retry
    processing.set(id, true);
    Promise.resolve().then(() => drain(id).catch(() => {}).finally(() => {
      processing.set(id, false);
      if (desired.has(id) && !retryTimers.has(id) && !errored.has(id)) start(id);
    }));
  };

  const enqueue = (id, patch) => {
    if (stopped) return null;
    const restartingAfterError = errored.delete(id);
    const current = desired.get(id);
    const revision = ++nextRevision;
    desired.set(id, {
      patch: { ...(current?.patch || {}), ...patch },
      revision,
    });
    bindBeforeUnload();
    if (!current || restartingAfterError) retryCount.set(id, 0);
    clearSavedTimer(id);
    if (retryTimers.has(id)) {
      // A real retry remains scheduled. Keep the status truthful while the
      // newest patch is coalesced into that retry.
      emit(id, 'retrying');
    } else {
      emit(id, 'saving');
      start(id);
    }
    return revision;
  };

  const enqueueAndWait = (id, patch) => {
    if (stopped) return Promise.reject(new Error('The goal save queue is no longer available.'));
    const revision = enqueue(id, patch);
    return new Promise((resolve, reject) => {
      const current = waiters.get(id) || [];
      current.push({ revision, resolve, reject });
      waiters.set(id, current);
    });
  };

  const retry = (id) => {
    if (stopped || !desired.has(id)) return;
    errored.delete(id);
    if (retryTimers.has(id)) { clearTimeout(retryTimers.get(id)); retryTimers.delete(id); }
    retryCount.set(id, 0);
    processing.set(id, false);
    emit(id, 'saving');
    start(id);
  };

  const isPending = (id) => (id ? desired.has(id) : desired.size > 0);

  const getStatus = (id) => statuses.get(id);

  const discard = (id) => {
    if (!id) return;
    if (retryTimers.has(id)) {
      clearTimeout(retryTimers.get(id));
      retryTimers.delete(id);
    }
    clearSavedTimer(id);
    desired.delete(id);
    retryCount.delete(id);
    errored.delete(id);
    rejectWaiters(id, new Error('The goal was deleted before its pending save completed.'));
    emit(id, undefined);
    maybeUnbindBeforeUnload();
  };

  const subscribe = (listener) => {
    if (typeof listener !== 'function') return () => {};
    subscribers.add(listener);
    statuses.forEach((status, id) => listener(id, status));
    return () => subscribers.delete(listener);
  };

  const destroy = () => {
    stopped = true;
    retryTimers.forEach((t) => clearTimeout(t)); retryTimers.clear();
    savedTimers.forEach((t) => clearTimeout(t)); savedTimers.clear();
    processing.clear();
    waiters.forEach((_pending, id) => {
      rejectWaiters(id, new Error('The goal save queue was stopped before saving completed.'));
    });
    desired.clear();
    errored.clear();
    statuses.clear();
    subscribers.clear();
    if (typeof window !== 'undefined' && beforeUnloadBound) {
      window.removeEventListener('beforeunload', onBeforeUnload, { capture: true });
      beforeUnloadBound = false;
    }
  };

  return {
    enqueue,
    enqueueAndWait,
    retry,
    isPending,
    getStatus,
    discard,
    subscribe,
    destroy,
  };
}
