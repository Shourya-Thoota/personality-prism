import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { FRAMEWORKS } from '@/utils/frameworks';

export const TEST_LINKS = FRAMEWORKS.map((f) => ({
  name: f.title,
  page: f.testPage,
  to: '/' + f.testPage,
}));

export default function TestsMenu({ currentPageName }) {
  const [open, setOpen] = useState(false);
  const active = TEST_LINKS.some((t) => t.page === currentPageName);

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`inline-flex items-center gap-1 text-[14px] font-medium transition-all duration-150 hover:scale-105 hover:-translate-y-0.5 ${active ? 'text-terracotta' : 'text-espresso/80 hover:text-terracotta'}`}
      >
        All Tests
        <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute left-1/2 top-full mt-2 -translate-x-1/2 z-50 bg-white border border-gray-200 rounded-2xl shadow-lg py-2 w-64"
        >
          {TEST_LINKS.map((t) => (
            <Link
              key={t.page}
              to={t.to}
              onClick={() => setOpen(false)}
              className={`block w-full px-4 py-2.5 text-sm transition-colors ${currentPageName === t.page ? 'text-terracotta bg-terracotta/5 font-semibold' : 'text-espresso/80 hover:text-terracotta hover:bg-gray-50'}`}
            >
              {t.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}