import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

const CATEGORIES = ['communication', 'career', 'relationships', 'wellbeing', 'leadership', 'other'];

// Radix-backed edit dialog for an existing development goal.
export default function EditGoalDialog({ goal, open, onOpenChange, onSave }) {
  const [form, setForm] = useState({ title: '', category: 'communication', next_step: '', target_date: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (goal) {
      setForm({
        title: goal.title || '',
        category: goal.category || 'communication',
        next_step: goal.next_step || '',
        target_date: goal.target_date || '',
      });
    }
    setError('');
  }, [goal]);

  const submit = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.next_step.trim()) {
      setError('Add a clear goal and one next step.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const ok = await onSave?.(goal, {
        title: form.title.trim(),
        category: form.category,
        next_step: form.next_step.trim(),
        target_date: form.target_date,
      });
      if (ok === true) onOpenChange(false);
    } catch {
      setError('The goal could not be saved. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(n) => { if (saving && !n) return; onOpenChange(n); }}>
      <DialogContent className="max-w-lg rounded-3xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl text-espresso">Edit goal</DialogTitle>
          <DialogDescription>Update the goal, its next step, category, or deadline.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <label className="block">
            <span className="text-xs font-bold text-espresso/65">What do you want to practice?</span>
            <input
              aria-label="Goal title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              maxLength={120}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-border bg-cream px-3 text-sm text-espresso outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/15"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-espresso/65">Category</span>
            <select
              aria-label="Goal category"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-border bg-cream px-3 text-sm capitalize text-espresso outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/15"
            >
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-bold text-espresso/65">Next observable step</span>
            <textarea
              aria-label="Next observable step"
              value={form.next_step}
              onChange={(e) => setForm((f) => ({ ...f, next_step: e.target.value }))}
              maxLength={300}
              rows={3}
              className="mt-1.5 w-full resize-none rounded-xl border border-border bg-cream p-3 text-sm text-espresso outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/15"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-espresso/65">Target date (optional)</span>
            <input
              type="date"
              aria-label="Target date (optional)"
              value={form.target_date}
              onChange={(e) => setForm((f) => ({ ...f, target_date: e.target.value }))}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-border bg-cream px-3 text-sm text-espresso outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/15"
            />
          </label>
          {error ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-800">{error}</p> : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
            <Button type="submit" disabled={saving} className="bg-terracotta hover:bg-terracotta/90 text-cream">
              {saving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving</> : 'Save changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}