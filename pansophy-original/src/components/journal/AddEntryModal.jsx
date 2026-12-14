import React, { useState } from 'react';
import { motion } from "framer-motion";
import { X, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import MobileSheetSelect from "./MobileSheetSelect";
import { useAuth } from '@/lib/AuthContext';
import { createJournalEntry, fetchLatestPersonalityType } from "@/utils/journalEntries";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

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

export default function AddEntryModal({ onClose, selectedPrompt }) {
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: selectedPrompt ? `Prompt: ${selectedPrompt.text}\n\n` : '',
    category: selectedPrompt?.category || 'reflection',
    tags: [],
    mood: 'thoughtful',
    prompt_used: selectedPrompt?.text || null
  });
  const [tagInput, setTagInput] = useState('');

  const { user } = useAuth();

  const { data: latestPersonalityType } = useQuery({
    queryKey: ['latest-personality-type', user?.id],
    queryFn: () => fetchLatestPersonalityType(user?.id),
    enabled: !!user?.id,
  });

  const handleAddTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!formData.tags.includes(tagInput.trim())) {
        setFormData(prev => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error('Please fill in title and content');
      return;
    }

    setSaving(true);
    try {
      const entryData = {
        ...formData,
        personality_type: latestPersonalityType || null
      };

      await createJournalEntry(user?.id, entryData);
      queryClient.invalidateQueries({ queryKey: ['journal-entries'] });
      toast.success('Entry saved successfully!');
      onClose();
    } catch (error) {
      toast.error('Failed to save entry');
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex h-dvh items-center justify-center bg-black/50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-card"
      >
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between border-b border-border bg-card px-6 py-4">
            <h2 className="font-heading text-2xl font-semibold text-espresso">New Journal Entry</h2>
            <button type="button" onClick={onClose} className="text-espresso/40 hover:text-terracotta">
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-espresso/80 mb-2">Title</label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Give your entry a title..."
                className="text-lg"
              />
            </div>

            {/* Category and Mood */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-espresso/80 mb-2">Category</label>
                <MobileSheetSelect
                  value={formData.category}
                  onValueChange={(v) => setFormData(prev => ({ ...prev, category: v }))}
                  options={CATEGORY_OPTIONS}
                  triggerClassName="w-full h-10 rounded-xl border-border bg-transparent"
                  title="Category"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-espresso/80 mb-2">Mood</label>
                <MobileSheetSelect
                  value={formData.mood}
                  onValueChange={(v) => setFormData(prev => ({ ...prev, mood: v }))}
                  options={MOOD_OPTIONS}
                  triggerClassName="w-full h-10 rounded-xl border-border bg-transparent"
                  title="Mood"
                />
              </div>
            </div>

            {/* Content */}
            <div>
              <label className="block text-sm font-semibold text-espresso/80 mb-2">Content</label>
              <Textarea
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                placeholder="Write your thoughts..."
                className="min-h-[300px] resize-none"
              />
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-semibold text-espresso/80 mb-2">Tags</label>
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                placeholder="Add tags (press Enter)..."
              />
              {formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {formData.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-terracotta/15 text-terracotta rounded-full text-sm"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="hover:text-terracotta/80"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div
            className="flex shrink-0 justify-end gap-3 border-t border-border bg-cream/50 px-6 pt-4"
            style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))' }}
          >
            <Button type="button" onClick={onClose} variant="outline">
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={saving}
              className="bg-terracotta hover:bg-terracotta/90"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Entry
                </>
              )}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
