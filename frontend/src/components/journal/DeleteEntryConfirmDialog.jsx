import React, { useRef, useState } from 'react';
import { Loader2, Trash2 } from 'lucide-react';
import { deleteJournalEntry } from '@/utils/journalEntries';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

// Accessible, owner-scoped confirmation for deleting a single journal entry.
// - Never deletes on the first click: the trash button only opens this dialog.
// - Cancel closes the dialog and preserves the entry.
// - Delete removes ONLY this entry (deleteJournalEntry runs under
//   journal_entries' owner-only RLS policy, so another user's id cannot be
//   deleted even if supplied from the browser).
// - Double-click guard + success is only shown after the delete resolves.
export default function DeleteEntryConfirmDialog({ entry, open, onOpenChange, onDeleted }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const confirmRef = useRef(false);

  const title = entry?.title || 'Untitled entry';

  const handleConfirm = async () => {
    if (busy || confirmRef.current || !entry?.id) return;
    confirmRef.current = true;
    setBusy(true);
    setError('');
    try {
      await deleteJournalEntry(entry.id);
      toast.success('Entry deleted');
      onOpenChange(false);
      onDeleted?.(entry.id);
    } catch (err) {
      setError('We could not delete this entry. Please try again.');
    } finally {
      setBusy(false);
      confirmRef.current = false;
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={(next) => { if (busy && !next) return; onOpenChange(next); }}>
      <AlertDialogContent className="rounded-3xl">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-heading">Delete this journal entry?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently removes the entry shown below. You can cancel to keep it.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="rounded-2xl border border-border bg-cream/60 p-4">
          <p className="text-sm font-semibold text-espresso">{title}</p>
          {entry?.content ? (
            <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-xs text-espresso/60">{entry.content}</p>
          ) : null}
          {entry?.created_at ? (
            <p className="mt-2 text-[11px] text-espresso/40">
              {new Date(entry.created_at).toLocaleString('en-US', { dateStyle: 'long', timeStyle: 'short' })}
            </p>
          ) : null}
        </div>

        {error ? <p role="alert" className="text-sm text-red-600">{error}</p> : null}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={busy}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            {busy ? 'Deleting…' : 'Delete entry'}
          </button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}