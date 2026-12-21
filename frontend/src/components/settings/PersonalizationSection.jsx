import React, { useState } from 'react';
import { BrainCircuit, Check, HeartHandshake, MessageSquareText, SlidersHorizontal, Target } from 'lucide-react';
import {
  DEFAULT_COACH_PREFERENCES,
  loadCoachPreferences,
  saveCoachPreferences,
} from '@/utils/coachPreferences';

const groups = [
  {
    key: 'tone',
    label: 'Coach tone',
    description: 'How the AI Coach communicates with you.',
    icon: MessageSquareText,
    options: [
      ['balanced', 'Balanced'], ['encouraging', 'Encouraging'], ['direct', 'Direct'], ['analytical', 'Analytical'],
    ],
  },
  {
    key: 'detail',
    label: 'Response depth',
    description: 'How much explanation and structure you prefer.',
    icon: SlidersHorizontal,
    options: [['concise', 'Concise'], ['balanced', 'Balanced'], ['detailed', 'Detailed']],
  },
  {
    key: 'focus',
    label: 'Primary focus',
    description: 'The lens your Coach should prioritize unless you ask otherwise.',
    icon: Target,
    options: [['growth', 'Personal growth'], ['career', 'Career'], ['relationships', 'Relationships'], ['wellbeing', 'Wellbeing']],
  },
  {
    key: 'challenge',
    label: 'Challenge level',
    description: 'How strongly the Coach should question assumptions and blind spots.',
    icon: HeartHandshake,
    options: [['gentle', 'Gentle'], ['balanced', 'Balanced'], ['challenging', 'Challenge me']],
  },
];

export default function PersonalizationSection() {
  const [preferences, setPreferences] = useState(() => loadCoachPreferences());
  const [saved, setSaved] = useState(false);

  const update = (key, value) => setPreferences((current) => ({ ...current, [key]: value }));
  const handleSave = () => {
    setPreferences(saveCoachPreferences(preferences));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };
  const handleReset = () => {
    setPreferences({ ...DEFAULT_COACH_PREFERENCES });
    saveCoachPreferences(DEFAULT_COACH_PREFERENCES);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  return (
    <section className="space-y-7 rounded-2xl border border-border bg-card p-6 shadow-sm" aria-labelledby="personalization-heading">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="personalization-heading" className="font-heading text-lg font-semibold text-espresso">Personalization</h2>
          <p className="mt-0.5 text-sm text-espresso/60">Shape how your AI Coach and Action Studio respond.</p>
        </div>
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-terracotta/10 text-terracotta"><BrainCircuit className="h-5 w-5" aria-hidden="true" /></span>
      </div>

      {groups.map((group) => {
        const Icon = group.icon;
        return (
          <fieldset key={group.key} className="space-y-3">
            <legend className="w-full">
              <span className="flex items-center gap-2 text-sm font-semibold text-espresso"><Icon className="h-4 w-4 text-terracotta" aria-hidden="true" /> {group.label}</span>
              <span className="mt-1 block text-xs text-espresso/50">{group.description}</span>
            </legend>
            <div className={`grid gap-2 ${group.options.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3'}`}>
              {group.options.map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={preferences[group.key] === value}
                  onClick={() => update(group.key, value)}
                  className={`min-h-11 rounded-xl border-2 px-3 text-sm font-semibold transition-colors ${preferences[group.key] === value ? 'border-terracotta bg-terracotta/10 text-terracotta' : 'border-border text-espresso/65 hover:border-terracotta/30'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
        );
      })}

      <div className="rounded-2xl border border-sage/20 bg-sage/10 p-4">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-sage">Your current style</p>
        <p className="mt-2 text-sm leading-relaxed text-espresso/70">
          {preferences.tone === 'balanced' ? 'Grounded' : preferences.tone.charAt(0).toUpperCase() + preferences.tone.slice(1)} responses, {preferences.detail} detail, focused on {preferences.focus}, with a {preferences.challenge} challenge level.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <button type="button" onClick={handleReset} className="min-h-11 px-3 text-sm font-semibold text-espresso/55 hover:text-terracotta">Reset to balanced</button>
        <button type="button" onClick={handleSave} className="inline-flex min-h-11 min-w-40 items-center justify-center gap-2 rounded-full bg-terracotta px-5 text-sm font-bold text-cream hover:bg-terracotta/90">
          {saved ? <><Check className="h-4 w-4" aria-hidden="true" /> Saved</> : 'Save preferences'}
        </button>
      </div>
    </section>
  );
}
