import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BadgeDollarSign, Compass, Home, Sparkles } from 'lucide-react';

import { getActiveMobileNavKey, getMobileNavItems } from '@/utils/mobileNavigation';

const ICONS = {
  home: Home,
  discover: Compass,
  ai: Sparkles,
  pricing: BadgeDollarSign,
};

export default function BottomNav() {
  const location = useLocation();
  const activeKey = getActiveMobileNavKey(location.pathname);
  const items = getMobileNavItems();

  return (
    <nav
      aria-label="Primary navigation"
      data-mobile-bottom-nav=""
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-espresso/10 bg-cream/95 shadow-[0_-12px_30px_-24px_rgba(58,46,39,0.5)] backdrop-blur-xl md:hidden"
      style={{
        paddingRight: 'env(safe-area-inset-right)',
        paddingBottom: 'env(safe-area-inset-bottom)',
        paddingLeft: 'env(safe-area-inset-left)',
      }}
    >
      <div
        className="grid h-[var(--mobile-bottom-nav-height)] gap-2 px-2"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      >
        {items.map((item) => {
          const Icon = ICONS[item.key];
          const active = activeKey === item.key;
          return (
            <Link
              key={item.key}
              to={item.to}
              aria-current={active ? 'page' : undefined}
              className={`relative flex min-h-11 min-w-11 select-none flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1 ${
                active ? 'font-extrabold text-espresso' : 'font-semibold text-espresso/70 hover:bg-terracotta/5 hover:text-espresso'
              }`}
            >
              {active && <span aria-hidden="true" className="absolute top-1 h-1 w-8 rounded-full bg-terracotta" />}
              <span className={`flex h-7 w-9 items-center justify-center rounded-full ${active ? 'bg-terracotta/10' : ''}`}>
                <Icon className={`h-5 w-5 ${active ? 'text-terracotta' : ''}`} aria-hidden="true" />
              </span>
              <span className="min-h-6 max-w-full text-[11px] leading-3 min-[351px]:text-xs">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
