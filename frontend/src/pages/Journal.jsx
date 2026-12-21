import React, { useState } from 'react';
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/AuthContext";
import { listJournalEntries } from "@/utils/journalEntries";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { BookOpen, Plus, Search } from "lucide-react";
import JournalPrompts from "@/components/journal/JournalPrompts";
import JournalEntryCard from "@/components/journal/JournalEntryCard";
import JournalEntryDialog from "@/components/journal/JournalEntryDialog";
import FilterBar from "@/components/journal/FilterBar";
import PaywallGate from "@/components/PaywallGate";
import PullToRefresh from "@/components/PullToRefresh";
import { loadMyAccess } from '@/utils/access';

export default function Journal() {
  const [entryDialog, setEntryDialog] = useState({ open: false, entry: null, prompt: null });
  const [filters, setFilters] = useState({ category: 'all', tags: [] });
  const [searchQuery, setSearchQuery] = useState('');

  const { user, isLoadingAuth } = useAuth();

  const { data: entries = [], isLoading, refetch } = useQuery({
    queryKey: ['journal-entries', user?.id],
    queryFn: () => listJournalEntries(100),
    enabled: !!user?.id,
  });

  const { data: access, isLoading: accessLoading } = useQuery({
    queryKey: ['my-access', user?.id],
    queryFn: () => loadMyAccess(undefined),
    enabled: !!user?.id,
  });

  const hasAIAccess = Boolean(access?.admin || access?.hasAIAccess);
  const hasPaid = Boolean(access?.admin || access?.hasTestsAccess);

  const handlePromptSelect = (prompt) => {
    setEntryDialog({ open: true, entry: null, prompt });
  };

  const filteredEntries = entries.filter(entry => {
    const matchesCategory = filters.category === 'all' || entry.category === filters.category;
    const matchesTags = filters.tags.length === 0 || filters.tags.some(tag => entry.tags?.includes(tag));
    const matchesSearch = !searchQuery || 
      entry.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.content?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesCategory && matchesTags && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-cream px-4 py-6 md:py-8">
      <PullToRefresh onRefresh={refetch}>
      <PaywallGate hasPaid={hasPaid} loading={(accessLoading && !!user) || isLoadingAuth} user={user} featureName="Personal Journal">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-7 md:mb-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-terracotta flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-cream" />
              </div>
              <div>
                <h1 className="font-heading text-3xl font-semibold text-espresso">Personal Journal</h1>
                <p className="text-espresso/70">Your space for reflection and growth</p>
              </div>
            </div>
            <Button 
              onClick={() => setEntryDialog({ open: true, entry: null, prompt: null })}
              className={`${entries.length === 0 ? 'hidden md:inline-flex' : ''} min-h-12 rounded-full bg-espresso px-6 text-base font-bold text-cream hover:bg-espresso/90 md:min-h-0 md:rounded-md md:bg-terracotta md:text-sm md:hover:bg-terracotta/90`}
            >
              <Plus className="w-5 h-5 mr-2" />
              New Entry
            </Button>
          </div>
        </motion.div>

        {/* AI Prompts */}
        {user && hasAIAccess && <JournalPrompts onPromptSelect={handlePromptSelect} />}

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <div className="flex flex-col gap-4 rounded-[1.75rem] border border-espresso/10 bg-card p-4 shadow-sm sm:flex-row md:rounded-xl md:border-border">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-espresso/40" />
              <input
                type="text"
                aria-label="Search journal entries"
                placeholder="Search entries..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-border bg-cream/60 py-2 pl-10 pr-4 text-base focus:outline-none focus:ring-2 focus:ring-terracotta md:rounded-lg"
              />
            </div>
            <FilterBar filters={filters} onFiltersChange={setFilters} />
          </div>
        </motion.div>

        {/* Entries */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-terracotta border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredEntries.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="w-24 h-24 rounded-full bg-terracotta/10 flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-12 h-12 text-terracotta" />
            </div>
            <h3 className="text-xl font-semibold text-espresso mb-2">No entries yet</h3>
            <p className="text-espresso/60 mb-6">Start your journaling journey today</p>
            <Button 
              onClick={() => setEntryDialog({ open: true, entry: null, prompt: null })}
              className="min-h-12 rounded-full bg-espresso px-6 text-base font-bold text-cream hover:bg-espresso/90 md:min-h-0 md:rounded-md md:bg-terracotta md:text-sm"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create First Entry
            </Button>
          </motion.div>
        ) : (
          <div className="grid gap-4">
            {filteredEntries.map((entry, index) => (
              <JournalEntryCard key={entry.id} entry={entry} delay={index * 0.05} />
            ))}
          </div>
        )}

        {/* Create/Edit Entry Dialog */}
        <JournalEntryDialog
          entry={entryDialog.entry}
          selectedPrompt={entryDialog.prompt}
          open={entryDialog.open}
          onOpenChange={(open) => setEntryDialog((prev) => ({ ...prev, open }))}
          onSaved={() => refetch()}
        />
      </div>
      </PaywallGate>
      </PullToRefresh>
    </div>
  );
}
