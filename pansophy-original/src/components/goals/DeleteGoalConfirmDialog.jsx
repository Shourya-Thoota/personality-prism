import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Trash2 } from 'lucide-react';
import { api } from '@/lib/apiClient';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function DeleteGoalConfirmDialog({
  goal,
  open,
  onOpenChange,
  onDeleted,
  returnFocusRef = undefined,
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const requestInFlight = useRef(false);
  const deleted = useRef(false);
  const cancelRef = useRef(null);
  const title = goal?.title?.trim() || 'Untitled goal';

  useEffect(() => {
    if (open) {
      setError('');
      deleted.current = false;
    }
  }, [open, goal?.id]);

  const handleOpenChange = (nextOpen) => {
    if (busy && !nextOpen) return;
    onOpenChange(nextOpen);
  };

  const handleDelete = async () => {
    if (!goal?.id || busy || requestInFlight.current) return;
    requestInFlight.current = true;
    setBusy(true);
    setError('');

    try {
      await api.delete(`/goals/${goal.id}`);
      deleted.current = true;
      onDeleted(goal.id);
      onOpenChange(false);
    } catch {
      setError('The goal could not be deleted. Please try again.');
    } finally {
      requestInFlight.current = false;
      setBusy(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent
        className="w-[calc(100vw-2rem)] max-w-lg rounded-3xl"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          cancelRef.current?.focus();
        }}
        onCloseAutoFocus={(event) => {
          if (deleted.current && returnFocusRef?.current) {
            event.preventDefault();
            returnFocusRef.current.focus();
            deleted.current = false;
          }
        }}
        onEscapeKeyDown={(event) => {
          if (busy) event.preventDefault();
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle className="font-heading text-xl text-espresso">
            Delete “{title}”?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This permanently removes the goal and its saved progress. You can cancel to keep it.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error ? (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-800">
            {error}
          </p>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel ref={cancelRef} disabled={busy}>
            Keep goal
          </AlertDialogCancel>
          <button
            type="button"
            onClick={handleDelete}
            disabled={busy}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            {busy ? 'Deleting…' : 'Delete goal'}
          </button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
