import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { personalityTypes, groupInfo } from '@/components/test/personalityData';
import { ArrowLeft, ArrowRight, Brain, Heart, Users, Compass, Sparkles } from 'lucide-react';
import TypesPageLayout, { TypeCard } from '@/components/types/TypesPageLayout';
import { profileDetailUrl } from '@/utils/profileLookup';
import MethodologyDisclaimer from '@/components/MethodologyDisclaimer';
import useMobileViewport from '@/hooks/useMobileViewport';

const groupIcons = { analysts: Brain, diplomats: Heart, sentinels: Users, explorers: Compass };
const typeStats = [['16', 'Types'], ['4', 'Groups'], ['60+', 'Questions'], ['10 min', 'Test Time']];
const mobileGroupStyles = {
  analysts: {
    accent: 'bg-terracotta',
    soft: 'bg-terracotta/10',
    border: 'border-terracotta/20',
  },
  diplomats: {
    accent: 'bg-sage',
    soft: 'bg-sage/10',
    border: 'border-sage/25',
  },
  sentinels: {
    accent: 'bg-gold',
    soft: 'bg-gold/10',
    border: 'border-gold/25',
  },
  explorers: {
    accent: 'bg-espresso',
    soft: 'bg-espresso/10',
    border: 'border-espresso/15',
  },
};

function MBTICard({ code, groupKey, index }) {
  const t = personalityTypes[code];
  const group = groupInfo[groupKey];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
    >
      <TypeCard
        id={code}
        label={t.name}
        tagline={t.tagline}
        color={t.color}
        sublabel={group.name}
        href={profileDetailUrl(code)}
      />
    </motion.div>
  );
}

function MobileFilterButton({ active, groupKey = null, icon: Icon, children, onClick, full = false }) {
  const style = groupKey ? mobileGroupStyles[groupKey] : mobileGroupStyles.analysts;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-controls="mobile-profile-list"
      className={`flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-sm font-semibold transition-colors ${full ? 'col-span-2' : ''} ${
        active
          ? 'border-espresso bg-espresso text-cream'
          : 'border-espresso/55 bg-cream/70 text-espresso/75 hover:bg-terracotta/5'
      }`}
    >
      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${active ? 'bg-cream/10' : style.soft}`}>
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
      {children}
    </button>
  );
}

function MobileTypeCard({ code, groupKey }) {
  const type = personalityTypes[code];
  const group = groupInfo[groupKey];
  const style = mobileGroupStyles[groupKey];

  return (
    <Link
      to={profileDetailUrl(code)}
      data-card-link
      className="group block h-full rounded-[1.75rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
    >
      <article className={`relative h-full min-h-[184px] overflow-hidden rounded-[1.75rem] border bg-card p-5 shadow-[0_18px_44px_-38px_rgba(58,46,39,0.65)] ${style.border}`}>
        <div aria-hidden="true" className={`absolute -right-8 -top-8 h-28 w-28 rounded-full blur-2xl ${style.soft}`} />
        <div className="relative flex h-full flex-col">
          <div className="flex items-start justify-between gap-4">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl px-2 text-sm font-black text-espresso ${style.soft}`}>
              {code}
            </div>
            <span className="rounded-full bg-cream px-3 py-1.5 text-[11px] font-semibold text-espresso/70">
              {group.name}
            </span>
          </div>
          <h3 className="mt-5 font-heading text-[1.35rem] font-semibold leading-tight text-espresso">{type.name}</h3>
          <p className="mt-2 flex-1 text-base leading-6 text-espresso/75">{type.tagline}</p>
          <div className="mt-5 flex items-center justify-between border-t border-espresso/10 pt-4">
            <span className="text-sm font-semibold text-espresso/75">Explore this profile</span>
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${style.soft}`} aria-hidden="true">
              <ArrowRight className="h-4 w-4 text-espresso transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}

function MobileTypes({ activeGroup, filteredGroups, onGroupChange }) {
  return (
    <div
      data-types-variant="mobile"
      className="min-h-dvh overflow-x-hidden bg-cream px-4 pb-10 pt-5 text-espresso"
    >
      <div className="mx-auto max-w-xl">
        <Link
          to="/AllTypes"
          className="mb-3 inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-sm font-semibold text-espresso/75 transition-colors hover:bg-terracotta/5 hover:text-espresso"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All Frameworks
        </Link>

        <header className="relative overflow-hidden rounded-[2rem] border border-espresso/10 bg-card px-5 py-7 shadow-[0_22px_52px_-42px_rgba(58,46,39,0.65)]">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-gradient-to-br from-terracotta/30 to-gold/30 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-sage/15 blur-3xl" />
          <div className="relative">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-[1.4rem] bg-terracotta/10">
              <Brain className="h-6 w-6 text-espresso/75" aria-hidden="true" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.17em] text-espresso/70">Four Preference Pairs</p>
            <h1 className="mt-2 font-heading text-[2.15rem] font-semibold leading-[1.08] text-espresso">The 16 Self-Reflection Profiles</h1>
            <p className="mt-4 text-base leading-7 text-espresso/75">
              Explore all sixteen educational profiles. Each is a Personality Prism self-reflection profile — not an official Myers-Briggs result.
            </p>
            <dl className="mt-6 grid grid-cols-2 gap-2.5">
              {typeStats.map(([value, label]) => (
                <div key={label} className="rounded-2xl border border-espresso/10 bg-cream/70 px-4 py-3">
                  <dt className="text-xs font-medium text-espresso/70">{label}</dt>
                  <dd className="mt-0.5 font-heading text-xl font-semibold text-espresso">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </header>

        <section aria-labelledby="mobile-types-filter-heading" className="mt-5 rounded-[1.75rem] border border-espresso/10 bg-card p-4">
          <div className="mb-3 flex items-center justify-between gap-3 px-1">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-espresso/70">Find your lens</p>
              <h2 id="mobile-types-filter-heading" className="mt-0.5 font-heading text-xl font-semibold text-espresso">Browse by group</h2>
            </div>
            <Sparkles className="h-5 w-5 shrink-0 text-espresso/60" aria-hidden="true" />
          </div>
          <div role="group" aria-label="Filter profiles by group" className="grid grid-cols-2 gap-2">
            <MobileFilterButton
              full
              active={activeGroup === 'all'}
              icon={Brain}
              onClick={() => onGroupChange('all')}
            >
              All 16 profiles
            </MobileFilterButton>
            {Object.entries(groupInfo).map(([key, group]) => {
              const Icon = groupIcons[key];
              return (
                <MobileFilterButton
                  key={key}
                  groupKey={key}
                  active={activeGroup === key}
                  icon={Icon}
                  onClick={() => onGroupChange(key)}
                >
                  {group.name}
                </MobileFilterButton>
              );
            })}
          </div>
          <p className="mt-3 px-1 text-sm font-medium text-espresso/70" role="status" aria-live="polite">
            Showing {filteredGroups.reduce((total, [, group]) => total + group.types.length, 0)} profiles
          </p>
        </section>

        <div id="mobile-profile-list" className="mt-8 space-y-10">
          {filteredGroups.map(([groupKey, group]) => {
            const Icon = groupIcons[groupKey];
            const style = mobileGroupStyles[groupKey];
            return (
              <section key={groupKey} aria-labelledby={`mobile-${groupKey}-heading`}>
                <div className="mb-5 rounded-[1.75rem] border border-espresso/10 bg-card/80 p-4">
                  <div className="flex items-start gap-3.5">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${style.soft}`}>
                      <Icon className="h-5 w-5 text-espresso/75" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${style.accent}`} aria-hidden="true" />
                        <h2 id={`mobile-${groupKey}-heading`} className="font-heading text-[1.45rem] font-semibold text-espresso">{group.name}</h2>
                      </div>
                      <p className="mt-1.5 text-sm leading-6 text-espresso/75">{group.description}</p>
                      <p className="mt-2 text-xs font-semibold text-espresso/70">{group.types.length} profiles</p>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {group.types.map((code) => (
                    <MobileTypeCard key={code} code={code} groupKey={groupKey} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        <section className="mt-10 overflow-hidden rounded-[2rem] bg-espresso p-6 text-center text-cream shadow-[0_22px_52px_-38px_rgba(58,46,39,0.75)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-cream/10">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-heading text-2xl font-semibold">Don't know your profile yet?</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-cream/80">Take the assessment one calm question at a time and discover the profile that fits your preferences.</p>
          <Link
            to={createPageUrl('MBTITest')}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-cream px-5 py-3 text-sm font-bold leading-snug text-espresso transition-colors hover:bg-cream/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-espresso"
          >
            Take the Four Preferences Profile
          </Link>
        </section>

        <MethodologyDisclaimer className="mt-5 bg-card" />
      </div>
    </div>
  );
}

export default function Types() {
  React.useEffect(() => { document.title = '16 Self-Reflection Profiles | Personality Prism'; }, []);
  const [activeGroup, setActiveGroup] = useState('all');
  const isMobileViewport = useMobileViewport();

  const filteredGroups = activeGroup === 'all'
    ? Object.entries(groupInfo)
    : [[activeGroup, groupInfo[activeGroup]]];

  if (isMobileViewport) {
    return (
      <MobileTypes
        activeGroup={activeGroup}
        filteredGroups={filteredGroups}
        onGroupChange={setActiveGroup}
      />
    );
  }

  const filterBar = (
    <>
      <button
        onClick={() => setActiveGroup('all')}
        className="flex items-center gap-2 px-4 min-h-11 rounded-full text-xs font-bold transition-all border"
        style={activeGroup === 'all'
          ? { background: '#C0573B', color: '#fff', border: '1.5px solid #C0573B' }
          : { background: 'transparent', color: '#7a6d62', border: '1.5px solid #E0D6C7' }
        }
      >
        <Brain className="w-3.5 h-3.5" /> All 16
      </button>
      {Object.entries(groupInfo).map(([key, group]) => {
        const Icon = groupIcons[key];
        return (
          <button
            key={key}
            onClick={() => setActiveGroup(key)}
            className="flex items-center gap-2 px-4 min-h-11 rounded-full text-xs font-semibold transition-all border"
            style={activeGroup === key
              ? { background: '#C0573B18', color: '#C0573B', border: '1.5px solid #C0573B40' }
              : { background: 'transparent', color: '#7a6d62', border: '1.5px solid #E0D6C7' }
            }
          >
            <Icon className="w-3.5 h-3.5" />
            {group.name}
          </button>
        );
      })}
    </>
  );

  return (
    <TypesPageLayout
      title="The 16 Self-Reflection Profiles"
      subtitle="Four Preference Pairs"
      description="Explore all sixteen educational profiles. Each is a Personality Prism self-reflection profile — not an official Myers-Briggs result."
      icon={Brain}
      iconColor="#C0573B"
      filterBar={filterBar}
      stats={typeStats}
      ctaText="Don't know your profile yet?"
      ctaLink={createPageUrl('MBTITest')}
      ctaButtonText="Take the Four Preferences Profile"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={activeGroup}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="space-y-12"
        >
          {filteredGroups.map(([groupKey, group]) => {
            const Icon = groupIcons[groupKey];
            return (
              <div key={groupKey}>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm bg-espresso">
                    <Icon className="w-5 h-5 text-cream" />
                  </div>
                  <div>
                    <h2 className="font-heading text-xl font-semibold text-espresso">{group.name}</h2>
                    <p className="text-xs text-espresso/40 max-w-sm">{group.description}</p>
                  </div>
                  <div className="ml-auto hidden sm:flex items-center gap-1 px-3 py-1 rounded-full border text-xs font-semibold bg-terracotta/10 text-terracotta border-terracotta/30">
                    {group.types.length} types
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {group.types.map((code, i) => (
                    <MBTICard key={code} code={code} groupKey={groupKey} index={i} />
                  ))}
                </div>
              </div>
            );
          })}
        </motion.div>
      </AnimatePresence>
      <MethodologyDisclaimer className="mt-10" />
    </TypesPageLayout>
  );
}
