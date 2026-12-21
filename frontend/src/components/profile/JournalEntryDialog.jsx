import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Calendar, Tag } from "lucide-react";
import { format } from "date-fns";

const categoryColors = {
  reflection: "bg-blue-100 text-blue-700",
  growth: "bg-green-100 text-green-700",
  relationship: "bg-pink-100 text-pink-700",
  career: "bg-purple-100 text-purple-700",
  challenge: "bg-orange-100 text-orange-700",
  insight: "bg-yellow-100 text-yellow-700",
  gratitude: "bg-emerald-100 text-emerald-700",
  goal: "bg-indigo-100 text-indigo-700"
};

const moodEmoji = {
  great: "😊",
  good: "🙂",
  neutral: "😐",
  struggling: "😔",
  overwhelmed: "😰"
};

export default function JournalEntryDialog({ entry, onClose }) {
  return (
    <Dialog open={!!entry} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="space-y-3">
            {/* Category and Mood */}
            <div className="flex items-center gap-2">
              <Badge className={categoryColors[entry.category]}>
                {entry.category}
              </Badge>
              {entry.mood && (
                <span className="text-xl">{moodEmoji[entry.mood]}</span>
              )}
            </div>

            {/* Title */}
            <DialogTitle className="text-2xl">{entry.title || 'Journal entry'}</DialogTitle>
            <DialogDescription className="sr-only">
              Read the details of this saved journal entry.
            </DialogDescription>

            {/* Meta */}
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {format(new Date(entry.created_at), 'MMMM d, yyyy')}
              </div>
              {entry.personality_type && (
                <Badge variant="outline">{entry.personality_type}</Badge>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {/* Prompt */}
          {entry.prompt_used && (
            <div className="p-3 bg-violet-50 rounded-lg border border-violet-100">
              <p className="text-sm text-violet-700">
                <span className="font-semibold">Prompt: </span>
                {entry.prompt_used}
              </p>
            </div>
          )}

          {/* Content */}
          <div className="prose prose-sm max-w-none">
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {entry.content}
            </p>
          </div>

          {/* Tags */}
          {entry.tags && entry.tags.length > 0 && (
            <div className="pt-4 border-t">
              <div className="flex items-center gap-2 flex-wrap">
                <Tag className="w-4 h-4 text-gray-400" />
                {entry.tags.map((tag, i) => (
                  <span key={i} className="text-sm px-3 py-1 bg-gray-100 text-gray-700 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
