import React, { useState } from 'react';
import { motion } from "framer-motion";
import { Accessibility, BrainCircuit, User, Palette, Shield, LogOut, ChevronRight, CreditCard } from "lucide-react";
import { maskEmail } from "@/utils/maskEmail";
import AccountSection from "@/components/settings/AccountSection";
import AppearanceSection from "@/components/settings/AppearanceSection";
import PrivacySection from "@/components/settings/PrivacySection";
import BillingSection from "@/components/settings/BillingSection";
import AccessibilitySection from "@/components/settings/AccessibilitySection";
import PersonalizationSection from "@/components/settings/PersonalizationSection";
import { useAuth } from "@/lib/AuthContext";
import useMobileViewport from '@/hooks/useMobileViewport';
import UserAvatar from '@/components/UserAvatar';

const tabs = [
  { id: "account", label: "Account", icon: User },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "accessibility", label: "Accessibility", icon: Accessibility },
  { id: "personalization", label: "Personalization", icon: BrainCircuit },
  { id: "privacy", label: "Privacy & Data", icon: Shield },
  { id: "billing", label: "Billing", icon: CreditCard },
];

function MobileSettingsPicker({ activeTab, onChange, user, onLogout }) {
  return (
    <motion.section
      aria-label="Settings sections"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[1.75rem] border border-espresso/10 bg-card p-3 shadow-sm"
    >
      {user && (
        <div className="mb-3 flex min-w-0 items-center gap-3 rounded-2xl bg-cream px-3 py-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-terracotta text-base font-bold text-cream">
            <UserAvatar user={user} initial={(user.display_name || user.full_name)?.charAt(0)?.toUpperCase() || 'U'} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-base font-bold text-espresso">{user.display_name || user.full_name || 'Your account'}</p>
            <p className="truncate text-sm text-espresso/70">{maskEmail(user.email)}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              aria-pressed={active}
              className={`flex min-h-12 min-w-0 items-center gap-2 rounded-2xl px-3 py-2 text-left text-sm font-bold ${
                active
                  ? 'bg-espresso text-cream shadow-sm'
                  : 'border border-espresso/10 bg-cream text-espresso/75 hover:bg-terracotta/5'
              }`}
            >
              <Icon className={`h-5 w-5 shrink-0 ${active ? 'text-gold' : 'text-terracotta'}`} aria-hidden="true" />
              <span className="min-w-0 leading-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onLogout}
        className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-red-700 hover:bg-red-50 dark:text-red-300"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
        Sign out
      </button>
    </motion.section>
  );
}

export default function Settings() {
  React.useEffect(() => { document.title = 'Settings | Personality Prism'; }, []);
  const [activeTab, setActiveTab] = useState("account");
  const { logout, user: settingsUser, refreshSession } = useAuth();
  const isMobileViewport = useMobileViewport();

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-cream px-4 py-6 md:py-12">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6 md:mb-8">
          <p className="mb-1 font-heading text-base italic text-espresso/70 md:hidden">Your space</p>
          <h1 className="font-heading text-3xl font-semibold text-espresso">Settings</h1>
          <p className="mt-2 text-base leading-7 text-espresso/70 md:mt-1 md:text-espresso/60">Manage your account preferences and app settings.</p>
        </motion.div>

        <div className="flex flex-col md:flex-row gap-6">
          {isMobileViewport ? (
            <MobileSettingsPicker
              activeTab={activeTab}
              onChange={setActiveTab}
              user={settingsUser}
              onLogout={handleLogout}
            />
          ) : (
            <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="md:w-56 shrink-0"
          >
            <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all ${
                      activeTab === tab.id
                        ? 'bg-terracotta/10 text-terracotta border-l-2 border-terracotta'
                        : 'text-espresso/70 hover:bg-terracotta/5 border-l-2 border-transparent'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                    <ChevronRight className={`w-3.5 h-3.5 ml-auto transition-transform ${activeTab === tab.id ? 'text-terracotta' : 'text-espresso/30'}`} />
                  </button>
                );
              })}

              <div className="border-t border-border mt-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-500 hover:bg-red-50 transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>

            {settingsUser && (
              <div className="mt-4 bg-card rounded-2xl border border-border shadow-sm p-4 text-center">
                <div className="w-12 h-12 overflow-hidden rounded-full bg-terracotta flex items-center justify-center text-cream font-bold text-lg mx-auto mb-2">
                  <UserAvatar user={settingsUser} initial={(settingsUser.display_name || settingsUser.full_name)?.charAt(0)?.toUpperCase() || "U"} />
                </div>
                <p className="text-sm font-semibold text-espresso truncate">{settingsUser.display_name || settingsUser.full_name}</p>
                <p className="text-xs text-espresso/40 truncate">{maskEmail(settingsUser.email)}</p>
              </div>
            )}
            </motion.div>
          )}

          {/* Content */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1"
          >
            {activeTab === "account" && <AccountSection user={settingsUser} onUserUpdate={refreshSession} />}
            {activeTab === "appearance" && <AppearanceSection />}
            {activeTab === "accessibility" && <AccessibilitySection />}
            {activeTab === "personalization" && <PersonalizationSection />}
            {activeTab === "privacy" && <PrivacySection />}
            {activeTab === "billing" && <BillingSection user={settingsUser} />}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
