import React, { useEffect, useState } from 'react';
import { Save, Loader2, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import MobileSheetSelect from './MobileSheetSelect';
import { useAuth } from '@/lib/AuthContext';
import { createJournalEntry, updateJournalEntry, fetchLatestPersonalityType } from '@/utils/journalEntries';
import { useQueryClient, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';

const CATEGORY_OPTIONS = [
  { value: 'reflection', label: 'Reflection' },
  { value: 'growth', label: 'Growth' },
  { value: 'insight', label: 'Insight' },
  { value: 'challenge', label: 'Challenge' },
  { value: 'gratitude', label: 'Gratitude' },
  { value: 'goal', label: 'Goal' },
];
const MOOD_OPTIONS = [
  { value: 'happy', label: '😊 Happy' },
  { value: 'thoughtful', label: '🤔 Thoughtful' },
  { value: 'challenged', label: '💪 Challenged' },
  { value: 'inspired', label: '✨ Inspired' },
  { value: 'confused', label: '😕 Confused' },
  { value: 'grateful', label: '🙏 Grateful' },
];

// Radix-backed dialog used for both creating and editing a journal entry.
export default function JournalEntryDialog({ entry = null, selectedPrompt = null, open, onOpenChange, onSaved }) {
  const editing = !!entry;
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: '', content: '', category: 'reflection', tags: [], mood: 'thoughtful', prompt_used: null,
  });
  const [tagInput, setTagInput] = useState('');

  const { user } = useAuth();
  const { data: latestPersonalityType } = useQuery({
    queryKey: ['latest-personality-type', user?.id],
    queryFn: () => fetchLatestPersonalityType(user?.id),
    enabled: !!user?.id,
  });

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setFormData({
        title: entry.title || '',
        content: entry.content || '',
        category: entry.category || 'reflection',
        tags: entry.tags || [],
        mood: entry.mood || 'thoughtful',
        prompt_used: entry.prompt_used || null,
      });
    } else {
      setFormData({
        title: '',
        content: selectedPrompt ? `Prompt: ${selectedPrompt.text}\n\n` : '',
        category: selectedPrompt?.category || 'reflection',
        tags: [],
        mood: 'thoughtful',
        prompt_used: selectedPrompt?.text || null,
      });
    }
    setTagInput('');
  }, [open, entry, selectedPrompt]);

  const handleAddTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!formData.tags.includes(tagInput.trim())) {
        setFormData((prev) => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
      }
      setTagInput('');
    }
  };
  const handleRemoveTag = (tag) => setFormData((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tag) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error('Please fill in title and content');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...formData, title: formData.title.trim(), content: formData.content.trim() };
      if (editing) {
        await updateJournalEntry(entry.id, payload);
        toast.success('Entry updated');
      } else {
        await createJournalEntry(user?.id, { ...payload, personality_type: latestPersonalityType || null });
        toast.success('Entry saved successfully!');
      }
      queryClient.invalidateQueries({ queryKey: ['journal-entries'] });
      onSaved?.();
      onOpenChange(false);
    } catch (error) {
      toast.error(editing ? 'Failed to update entry' : 'Failed to save entry');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(n) => { if (saving && !n) return; onOpenChange(n); }}>
      <DialogContent className="flex max-h-[min(88dvh,52rem,calc(100dvh-2rem))] w-[calc(100vw-1.5rem)] max-w-2xl flex-col gap-0 overflow-hidden rounded-2xl p-0">
        <DialogHeader className="shrink-0 border-b border-border bg-card px-4 py-4 sm:px-6">
          <DialogTitle className="font-heading text-2xl text-espresso">{editing ? 'Edit Journal Entry' : 'New Journal Entry'}</DialogTitle>
          <DialogDescription>{editing ? 'Update your reflection or growth note.' : 'Capture a moment of reflection or growth.'}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
            <div>
              <label htmlFor="jed-title" className="mb-2 block text-sm font-semibold text-espresso/80">Title</label>
              <Input
                id="jed-title"
                value={formData.title}
                onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Give your entry a title..."
                className="text-lg"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="jed-category" className="mb-2 block text-sm font-semibold text-espresso/80">Category</label>
                <MobileSheetSelect
                  triggerId="jed-category"
                  value={formData.category}
                  onValueChange={(v) => setFormData((prev) => ({ ...prev, category: v }))}
                  options={CATEGORY_OPTIONS}
                  triggerClassName="w-full h-10 rounded-xl border-border bg-transparent"
                  title="Category"
                />
              </div>
              <div>
                <label htmlFor="jed-mood" className="mb-2 block text-sm font-semibold text-espresso/80">Mood</label>
                <MobileSheetSelect
                  triggerId="jed-mood"
                  value={formData.mood}
                  onValueChange={(v) => setFormData((prev) => ({ ...prev, mood: v }))}
                  options={MOOD_OPTIONS}
                  triggerClassName="w-full h-10 rounded-xl border-border bg-transparent"
                  title="Mood"
                />
              </div>
            </div>
            <div>
              <label htmlFor="jed-content" className="mb-2 block text-sm font-semibold text-espresso/80">Content</label>
              <Textarea
                id="jed-content"
                value={formData.content}
                onChange={(e) => setFormData((prev) => ({ ...prev, content: e.target.value }))}
                placeholder="Write your thoughts..."
                className="min-h-[300px] resize-none"
              />
            </div>
            <div>
              <label htmlFor="jed-tags" className="mb-2 block text-sm font-semibold text-espresso/80">Tags</label>
              <Input id="jed-tags" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={handleAddTag} placeholder="Add tags (press Enter)..." />
              {formData.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {formData.tags.map((tag, index) => (
                    <span key={index} className="inline-flex items-center gap-1 rounded-full bg-terracotta/15 px-3 py-1 text-sm text-terracotta">
                      {tag}
                      <button type="button" onClick={() => handleRemoveTag(tag)} className="hover:text-terracotta/80" aria-label={`Remove tag ${tag}`}>
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter
            className="shrink-0 border-t border-border bg-card px-4 py-4 sm:px-6"
          >
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
            <Button type="submit" disabled={saving} className="bg-terracotta hover:bg-terracotta/90">
              {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving…</> : <><Save className="w-4 h-4 mr-2" /> {editing ? 'Save changes' : 'Save Entry'}</>}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
