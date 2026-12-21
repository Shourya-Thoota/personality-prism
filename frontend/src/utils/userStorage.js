import { isMobileApp } from './mobileApp.js';

/**
 * User-scoped storage utilities.
 * All keys are prefixed with the user's ID so data never bleeds between accounts.
 */

const CURRENT_USER_ID_KEY = 'current_user_id';

function currentUserIdStorage() {
  return isMobileApp() ? localStorage : sessionStorage;
}

/**
 * Get the stored user ID from durable localStorage in the native wrapper and
 * tab-scoped sessionStorage in ordinary browsers.
 */
export function getStoredCurrentUserId() {
  return currentUserIdStorage().getItem(CURRENT_USER_ID_KEY);
}

/**
 * Get the current user ID (set at login by AuthContext).
 * Falls back to 'anonymous' — but protected pages always set this before use.
 */
export function getCurrentUserId() {
  return getStoredCurrentUserId() || 'anonymous';
}

/** Persist the current user marker in the platform-appropriate store. */
export function setCurrentUserId(userId) {
  const storage = currentUserIdStorage();
  if (userId == null || userId === '') {
    storage.removeItem(CURRENT_USER_ID_KEY);
    return;
  }

  // Do not silently move anonymous-scoped data here: it has no trustworthy
  // owner and could belong to a different person on a shared device.
  storage.setItem(CURRENT_USER_ID_KEY, String(userId));
}

/** Remove matching markers, or every marker after an authentication failure. */
export function clearCurrentUserId(expectedUserId) {
  const clearMarker = (storage) => {
    const storedUserId = storage.getItem(CURRENT_USER_ID_KEY);
    if (expectedUserId == null || storedUserId === String(expectedUserId)) {
      storage.removeItem(CURRENT_USER_ID_KEY);
    }
  };

  clearMarker(localStorage);
  clearMarker(sessionStorage);
}

/** Scope a key to the current user */
function scopedKey(key) {
  return `${getCurrentUserId()}__${key}`;
}

export const userStorage = {
  getItem(key) {
    return localStorage.getItem(scopedKey(key));
  },
  setItem(key, value) {
    localStorage.setItem(scopedKey(key), value);
  },
  removeItem(key) {
    localStorage.removeItem(scopedKey(key));
  },
};

export const userSession = {
  getItem(key) {
    return sessionStorage.getItem(scopedKey(key));
  },
  setItem(key, value) {
    sessionStorage.setItem(scopedKey(key), value);
  },
  removeItem(key) {
    sessionStorage.removeItem(scopedKey(key));
  },
};

/**
 * Clear all localStorage and sessionStorage keys belonging to a specific user ID.
 * Call this on logout BEFORE destroying the auth session. Iterates the standard
 * Storage surface (length + key()) — never touches another user's scoped keys,
 * and is a safe no-op when userId is absent.
 */
export function clearUserStorage(userId) {
  if (!userId) return;
  const prefix = `${userId}__`;

  const wipe = (storage) => {
    if (!storage || typeof storage.length !== 'number') return;
    const toRemove = [];
    for (let i = 0; i < storage.length; i += 1) {
      const key = storage.key(i);
      if (key && key.indexOf(prefix) === 0) toRemove.push(key);
    }
    toRemove.forEach((key) => storage.removeItem(key));
  };
  wipe(localStorage);
  wipe(sessionStorage);

  // Remove only a marker that still belongs to this user. A delayed cleanup
  // must not erase a newer account's marker.
  clearCurrentUserId(userId);
}
