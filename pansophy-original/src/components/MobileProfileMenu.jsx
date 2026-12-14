import React from 'react';
import { Link } from 'react-router-dom';
import { LogIn, LogOut, Settings, UserRound } from 'lucide-react';

import { useDismissOnEscape } from '@/hooks/useDismissOnEscape';
import { navigateToAppLogin } from '@/lib/authReturnTo';
import UserAvatar from '@/components/UserAvatar';

function userInitial(user) {
  const value = user?.display_name || user?.full_name || user?.email || 'P';
  return String(value).trim().charAt(0).toUpperCase() || 'P';
}

export default function MobileProfileMenu({ user, onLogout, active = false }) {
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef(null);
  const menuRef = React.useRef(null);

  const closeMenu = React.useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) window.requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  useDismissOnEscape(open, () => closeMenu(true));

  React.useEffect(() => {
    if (!open) return;
    window.requestAnimationFrame(() => {
      menuRef.current?.querySelector('[role="menuitem"]')?.focus();
    });
  }, [open]);

  const handleSignIn = () => {
    closeMenu();
    navigateToAppLogin();
  };

  const handleLogout = () => {
    closeMenu();
    onLogout?.();
  };

  const handleMenuKeyDown = (event) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const items = [...(menuRef.current?.querySelectorAll('[role="menuitem"]') || [])];
    if (items.length === 0) return;
    event.preventDefault();
    const currentIndex = items.indexOf(document.activeElement);
    let nextIndex;
    if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = items.length - 1;
    else if (event.key === 'ArrowDown') nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % items.length;
    else nextIndex = currentIndex <= 0 ? items.length - 1 : currentIndex - 1;
    items[nextIndex]?.focus();
  };

  return (
    <div className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-label={user ? 'Open Profile & Settings' : 'Open account menu'}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={`flex h-11 w-11 items-center justify-center rounded-full border bg-card shadow-sm transition-colors ${
          active
            ? 'border-terracotta ring-2 ring-terracotta/20'
            : 'border-espresso/10 hover:border-terracotta/35'
        }`}
      >
        <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-espresso text-base font-bold text-cream">
          {user ? <UserAvatar user={user} initial={userInitial(user)} /> : <UserRound className="h-5 w-5" aria-hidden="true" />}
        </span>
      </button>

      {open && (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => closeMenu(true)}
            className="fixed inset-0 z-40 cursor-default bg-transparent"
          />
          <div
            ref={menuRef}
            role="menu"
            aria-label="Profile & Settings"
            onKeyDown={handleMenuKeyDown}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) closeMenu();
            }}
            className="absolute right-0 top-full z-50 mt-2 w-[min(17rem,calc(100vw-2rem))] space-y-2 rounded-[1.35rem] border border-espresso/10 bg-card p-2 text-espresso shadow-xl"
          >
            <div className="px-3 pb-1 pt-2">
              <span className="block font-heading text-base font-semibold text-espresso">Profile &amp; Settings</span>
              <span className="mt-0.5 block truncate text-sm font-normal text-espresso/70">
                {user?.email || 'Sign in to open your personal space'}
              </span>
            </div>
            <div className="h-px bg-espresso/10" />

            {user ? (
              <>
                <Link
                  to="/Profile"
                  role="menuitem"
                  tabIndex={-1}
                  onClick={() => closeMenu()}
                  className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-base hover:bg-terracotta/10 focus:bg-terracotta/10"
                >
                  <UserRound className="h-5 w-5 text-terracotta" aria-hidden="true" />
                  Profile
                </Link>
                <Link
                  to="/Settings"
                  role="menuitem"
                  tabIndex={-1}
                  onClick={() => closeMenu()}
                  className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-base hover:bg-terracotta/10 focus:bg-terracotta/10"
                >
                  <Settings className="h-5 w-5 text-sage" aria-hidden="true" />
                  Settings
                </Link>
                <div className="h-px bg-espresso/10" />
                <button
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  onClick={handleLogout}
                  className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-base text-red-700 hover:bg-red-50 focus:bg-red-50 dark:text-red-300"
                >
                  <LogOut className="h-5 w-5" aria-hidden="true" />
                  Sign out
                </button>
              </>
            ) : (
              <button
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={handleSignIn}
                className="flex min-h-11 w-full items-center gap-2 rounded-xl bg-espresso px-3 text-left text-base font-bold text-cream hover:bg-espresso/90 focus:bg-espresso/90"
              >
                <LogIn className="h-5 w-5" aria-hidden="true" />
                Sign in
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
