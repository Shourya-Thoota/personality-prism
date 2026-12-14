import React from 'react';
import { Filter } from "lucide-react";
import MobileSheetSelect from "./MobileSheetSelect";

export default function FilterBar({ filters, onFiltersChange }) {
  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'reflection', label: 'Reflection' },
    { value: 'growth', label: 'Growth' },
    { value: 'insight', label: 'Insight' },
    { value: 'challenge', label: 'Challenge' },
    { value: 'gratitude', label: 'Gratitude' },
    { value: 'goal', label: 'Goal' },
  ];

  return (
    <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
      <Filter className="h-5 w-5 shrink-0 text-espresso/40" />
      <MobileSheetSelect
        triggerId="journal-category-filter"
        value={filters.category}
        onValueChange={(v) => onFiltersChange({ ...filters, category: v })}
        options={categories}
        placeholder="All categories"
        title="Filter journal entries by category"
        triggerClassName="h-auto min-h-11 min-w-0 flex-1 rounded-xl border-border bg-cream/60 text-base sm:w-[170px] sm:flex-none md:h-9 md:min-h-0 md:rounded-lg md:bg-transparent md:text-sm"
      />
    </div>
  );
}
