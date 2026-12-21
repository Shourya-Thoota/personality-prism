import { useEffect } from 'react';

/**
 * Installs a document-level Escape listener that calls `onClose` while `open`
 * is true and removes itself when the popup closes or the component unmounts.
 *
 * Used for lightweight popups (dropdown menus, custom dialogs) whose primary
 * keyboard close path is a native close button — the dismissal **backdrop
 * stays non-focusable**; this only provides Escape behavior so a screen-reader
 * / keyboard user has a documented way to dismiss the popup. Content rendered
 * inside Radix Dialog is already handled by Radix and does not need this hook.
 */
export function useDismissOnEscape(open, onClose) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [open, onClose]);
}