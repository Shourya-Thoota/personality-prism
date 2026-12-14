import React, { useState } from 'react';
import { motion } from "framer-motion";
import { Clock, Pencil, Tag, Trash2, Sparkles } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import DeleteEntryConfirmDialog from "./DeleteEntryConfirmDialog";
import JournalEntryDialog from "./JournalEntryDialog";

export default function JournalEntryCard({ entry, delay = 0 }) {
  const [expanded, setExpanded] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const queryClient = useQueryClient();

  const categoryColors = {
    reflection: 'bg-sage/15 text-espresso/75 border-sage/25 md:bg-blue-100 md:text-blue-700 md:border-blue-200',
    growth: 'bg-sage/15 text-espresso/75 border-sage/25 md:bg-emerald-100 md:text-emerald-700 md:border-emerald-200',
    insight: 'bg-terracotta/15 text-espresso/75 border-terracotta/30 md:text-terracotta',
    challenge: 'bg-gold/15 text-espresso/75 border-gold/30 md:bg-orange-100 md:text-orange-700 md:border-orange-200',
    gratitude: 'bg-terracotta/10 text-espresso/75 border-terracotta/20 md:bg-pink-100 md:text-pink-700 md:border-pink-200',
    goal: 'bg-espresso/5 text-espresso/75 border-espresso/15 md:bg-indigo-100 md:text-indigo-700 md:border-indigo-200'
  };

  const moodEmojis = {
    happy: '😊',
    thoughtful: '🤔',
    challenged: '💪',
    inspired: '✨',
    confused: '😕',
    grateful: '🙏'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="overflow-hidden rounded-[1.75rem] border border-espresso/10 bg-card shadow-[0_16px_36px_-30px_rgba(58,46,39,0.45)] transition-shadow hover:shadow-lg md:rounded-xl md:border-border md:shadow-none"
    >
      <div className="p-5">
        {/* Header */}
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${categoryColors[entry.category]}`}>
                {entry.category}
              </span>
              {entry.mood && (
                <span className="text-lg">{moodEmojis[entry.mood]}</span>
              )}
            </div>
            <h3 className="font-heading text-xl font-semibold text-espresso mb-1">{entry.title}</h3>
            <div className="flex items-center gap-2 text-sm text-espresso/60">
              <Clock className="w-4 h-4" />
              {new Date(entry.created_at).toLocaleString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                timeZoneName: 'short'
              })}
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button
              onClick={() => setEditOpen(true)}
              variant="ghost"
              size="icon"
              aria-label={`Edit entry: ${entry.title || 'Untitled entry'}`}
              className="text-espresso/70 hover:text-terracotta md:h-8 md:w-8 md:text-espresso/40"
            >
              <Pencil className="w-4 h-4" />
            </Button>
            <Button
              onClick={() => setConfirmOpen(true)}
              variant="ghost"
              size="icon"
              aria-label={`Delete entry: ${entry.title || 'Untitled entry'}`}
              className="text-espresso/70 hover:text-red-600 md:h-8 md:w-8 md:text-espresso/40"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Prompt Used */}
        {entry.prompt_used && (
          <div className="mb-3 p-3 bg-terracotta/10 rounded-lg border border-terracotta/20">
            <div className="flex items-start gap-2 text-base text-espresso/75 md:text-sm md:text-terracotta">
              <Sparkles className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span className="italic">{entry.prompt_used}</span>
            </div>
          </div>
        )}

        {/* Content Preview/Full */}
        <div className="mb-3">
          <p className={`text-espresso/80 leading-relaxed whitespace-pre-wrap ${!expanded && 'line-clamp-3'}`}>
            {entry.content}
          </p>
          {entry.content.length > 200 && (
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className="mt-2 inline-flex min-h-11 items-center rounded-full pr-3 text-base font-bold text-espresso/75 hover:text-terracotta md:min-h-0 md:text-sm md:font-medium md:text-terracotta"
            >
              {expanded ? 'Show less' : 'Read more'}
            </button>
          )}
        </div>

        {/* Tags */}
        {entry.tags && entry.tags.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <Tag className="w-4 h-4 text-espresso/40" />
            {entry.tags.map((tag, index) => (
              <span
                key={index}
                className="rounded-lg bg-cream/70 px-2.5 py-1.5 text-sm text-espresso/70 md:rounded-md md:px-2 md:py-1 md:text-xs"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <DeleteEntryConfirmDialog
        entry={entry}
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        onDeleted={() => queryClient.invalidateQueries({ queryKey: ['journal-entries'] })}
      />
      <JournalEntryDialog
        entry={entry}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSaved={() => queryClient.invalidateQueries({ queryKey: ['journal-entries'] })}
      />
    </motion.div>
  );
}
