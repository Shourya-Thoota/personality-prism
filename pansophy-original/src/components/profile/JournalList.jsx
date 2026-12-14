import React, { useState } from 'react';
import { motion } from "framer-motion";
import { listJournalEntries, deleteJournalEntry } from "@/utils/journalEntries";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Trash2, Calendar, Tag } from "lucide-react";
import { format } from "date-fns";
import JournalEntryDialog from "./JournalEntryDialog";
import { toast } from "sonner";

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

export default function JournalList() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [selectedEntry, setSelectedEntry] = useState(null);

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ['journal-entries'],
    queryFn: () => listJournalEntries(100),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteJournalEntry(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['journal-entries'] });
      const prev = queryClient.getQueryData(['journal-entries']);
      queryClient.setQueryData(
        ['journal-entries'],
        (old) => (Array.isArray(old) ? old : []).filter((entry) => entry.id !== id),
      );
      return { prev };
    },
    onError: (_e, _id, ctx) => {
      if (ctx) queryClient.setQueryData(['journal-entries'], ctx.prev);
      toast.error("Failed to delete entry");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['journal-entries'] });
    },
  });

  const filteredEntries = entries.filter(entry => {
    const matchesSearch = searchTerm === '' || 
      entry.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = filterCategory === 'all' || entry.category === filterCategory;
    
    return matchesSearch && matchesCategory;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500">Loading your journal...</div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        {/* Filters */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search entries, tags..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="reflection">Reflection</SelectItem>
                <SelectItem value="growth">Growth</SelectItem>
                <SelectItem value="relationship">Relationship</SelectItem>
                <SelectItem value="career">Career</SelectItem>
                <SelectItem value="challenge">Challenge</SelectItem>
                <SelectItem value="insight">Insight</SelectItem>
                <SelectItem value="gratitude">Gratitude</SelectItem>
                <SelectItem value="goal">Goal</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Entries */}
        {filteredEntries.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
            <p className="text-gray-500 mb-2">No journal entries yet</p>
            <p className="text-sm text-gray-400">Start writing to track your personality journey</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredEntries.map((entry, index) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setSelectedEntry(entry)}
                    aria-label={entry.title ? `Open entry: ${entry.title}` : 'Open journal entry'}
                    className="flex-1 min-w-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 rounded-xl"
                  >
                    {/* Header */}
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className={categoryColors[entry.category]}>
                        {entry.category}
                      </Badge>
                      {entry.mood && (
                        <span className="text-lg">{moodEmoji[entry.mood]}</span>
                      )}
                      <div className="flex items-center text-xs text-gray-500 ml-auto">
                        <Calendar className="w-3 h-3 mr-1" />
                        {format(new Date(entry.created_at), 'MMM d, yyyy')}
                      </div>
                    </div>

                    {/* Title */}
                    {entry.title && (
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 truncate">
                        {entry.title}
                      </h3>
                    )}

                    {/* Content Preview */}
                    <p className="text-gray-600 line-clamp-2 mb-3">
                      {entry.content}
                    </p>

                    {/* Tags */}
                    {entry.tags && entry.tags.length > 0 && (
                      <div className="flex items-center gap-2 flex-wrap">
                        <Tag className="w-3 h-3 text-gray-400" />
                        {entry.tags.map((tag, i) => (
                          <span key={i} className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Prompt Used */}
                    {entry.prompt_used && (
                      <div className="mt-3 p-2 bg-violet-50 rounded-lg border border-violet-100">
                        <p className="text-xs text-violet-700">
                          <span className="font-semibold">Prompt: </span>
                          {entry.prompt_used}
                        </p>
                      </div>
                    )}
                  </button>

                  {/* Delete Button */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      if (window.confirm('Delete this entry?')) {
                        deleteMutation.mutate(entry.id);
                      }
                    }}
                    aria-label={entry.title ? `Delete entry: ${entry.title}` : 'Delete journal entry'}
                    className="flex-shrink-0 text-gray-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* View/Edit Dialog */}
      {selectedEntry && (
        <JournalEntryDialog
          entry={selectedEntry}
          onClose={() => setSelectedEntry(null)}
        />
      )}
    </>
  );
}
