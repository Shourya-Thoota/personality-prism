import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ClipboardList, Notebook, Settings as SettingsIcon, Sparkles } from 'lucide-react';
import { createPageUrl } from '@/utils';

const PROFILE_LINKS = [
  {
    to: createPageUrl('MyTypes'),
    icon: Sparkles,
    title: 'My Assessment Profiles',
    description: 'Open the latest result for each Personality Prism assessment.',
    iconClass: 'bg-terracotta text-cream',
  },
  {
    to: createPageUrl('TestHistory'),
    icon: ClipboardList,
    title: 'Test History',
    description: 'See all past results, including saved records from retired assessments.',
    iconClass: 'bg-terracotta text-cream',
  },
  {
    to: '/Journal',
    icon: Notebook,
    title: 'Journal',
    description: 'Reflect, grow, and keep track of your reflections.',
    iconClass: 'bg-sage text-cream',
  },
  {
    to: createPageUrl('Settings'),
    icon: SettingsIcon,
    title: 'Settings',
    description: 'Manage access, privacy, data export, and account deletion.',
    iconClass: 'bg-sage text-cream',
  },
];

export default function Profile() {
  useEffect(() => { document.title = 'My Profile | Personality Prism'; }, []);

  return (
    <div className="min-h-screen bg-cream px-4 py-10 sm:py-14">
      <main className="mx-auto max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta">Your account</p>
          <h1 className="mt-1 font-heading text-3xl font-semibold text-espresso sm:text-4xl">My Profile</h1>
          <p className="mt-2 text-espresso/60">Your assessment profiles, history, journal, and settings in one place.</p>
        </motion.div>

        <nav aria-label="Profile links" className="grid gap-4">
          {PROFILE_LINKS.map(({ to, icon: Icon, title, description, iconClass }, index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link
                to={to}
                data-card-link
                className="group flex items-center justify-between gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-terracotta/35 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold text-espresso">{title}</span>
                    <span className="block text-sm text-espresso/55">{description}</span>
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-espresso/40 transition group-hover:text-terracotta" aria-hidden="true" />
              </Link>
            </motion.div>
          ))}
        </nav>
      </main>
    </div>
  );
}
