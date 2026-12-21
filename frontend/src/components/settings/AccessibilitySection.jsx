import React, { useEffect, useId, useRef, useState } from 'react';
import { Accessibility, Check, Eye, Focus, Link2, Move, RefreshCcw, TextCursorInput } from 'lucide-react';
import { APPEARANCE_KEY, applyAppearance, DEFAULT_APPEARANCE } from './AppearanceSection';

const motionOptions = [
  { id: 'system', label: 'Follow device' },
  { id: 'reduce', label: 'Reduce motion' },
  { id: 'full', label: 'Full motion' },
];

function PreferenceSwitch({ checked, description, icon: Icon, label, onChange }) {
  const labelId = useId();
  const descriptionId = useId();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelId}
      aria-describedby={descriptionId}
      onClick={() => onChange(!checked)}
      className="flex w-full items-start justify-between gap-4 rounded-2xl border border-border bg-cream/55 p-4 text-left hover:border-terracotta/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
    >
      <span className="flex min-w-0 gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-terracotta/10 text-terracotta">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span>
          <span id={labelId} className="block text-sm font-semibold text-espresso">{label}</span>
          <span id={descriptionId} className="mt-1 block text-xs leading-relaxed text-espresso/55">{description}</span>
        </span>
      </span>
      <span
        aria-hidden="true"
        className={`relative mt-1 h-7 w-12 shrink-0 rounded-full border transition-colors ${checked ? 'border-terracotta bg-terracotta' : 'border-border bg-espresso/15'}`}
      >
        <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
      </span>
    </button>
  );
}

function loadSettings() {
  try {
    return { ...DEFAULT_APPEARANCE, ...JSON.parse(localStorage.getItem(APPEARANCE_KEY) || '{}') };
  } catch {
    return DEFAULT_APPEARANCE;
  }
}

export default function AccessibilitySection() {
  const [settings, setSettings] = useState(DEFAULT_APPEARANCE);
  const [saved, setSaved] = useState(false);
  const settingsRef = useRef(DEFAULT_APPEARANCE);
  const savedTimerRef = useRef(null);

  useEffect(() => {
    const loaded = loadSettings();
    settingsRef.current = loaded;
    setSettings(loaded);
    return () => window.clearTimeout(savedTimerRef.current);
  }, []);

  const commit = (next) => {
    settingsRef.current = next;
    setSettings(next);
    try {
      localStorage.setItem(APPEARANCE_KEY, JSON.stringify(next));
    } catch (_error) {
      // Browser privacy settings may block storage; the preference still applies
      // for the current page session.
    }
    try {
      applyAppearance(next);
    } catch (_error) {
      // Keep the switch responsive even if a browser omits an optional media API.
    }
    setSaved(true);
    window.clearTimeout(savedTimerRef.current);
    savedTimerRef.current = window.setTimeout(() => setSaved(false), 1600);
  };

  const update = (key, value) => commit({ ...settingsRef.current, [key]: value });
  const resetAccessibility = () => commit({
    ...settingsRef.current,
    highContrast: DEFAULT_APPEARANCE.highContrast,
    motion: DEFAULT_APPEARANCE.motion,
    readableFont: DEFAULT_APPEARANCE.readableFont,
    lineSpacing: DEFAULT_APPEARANCE.lineSpacing,
    underlineLinks: DEFAULT_APPEARANCE.underlineLinks,
    strongFocus: DEFAULT_APPEARANCE.strongFocus,
  });

  return (
    <section className="space-y-6 rounded-2xl border border-border bg-card p-6 shadow-sm" aria-labelledby="accessibility-heading">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="accessibility-heading" className="font-heading text-lg font-semibold text-espresso">Accessibility</h2>
          <p className="mt-0.5 text-sm text-espresso/60">Make Personality Prism easier to read, navigate, and focus on.</p>
        </div>
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sage/15 text-sage">
          <Accessibility className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>

      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-espresso">Motion</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {motionOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={settings.motion === option.id}
              onClick={() => update('motion', option.id)}
              className={`min-h-11 rounded-xl border-2 px-3 text-sm font-semibold ${settings.motion === option.id ? 'border-terracotta bg-terracotta/10 text-terracotta' : 'border-border text-espresso/65 hover:border-terracotta/30'}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="space-y-3">
        <PreferenceSwitch checked={settings.highContrast} onChange={(value) => update('highContrast', value)} icon={Eye} label="High contrast" description="Strengthens text, borders, and controls throughout light and dark themes." />
        <PreferenceSwitch checked={settings.readableFont} onChange={(value) => update('readableFont', value)} icon={TextCursorInput} label="Readable sans-serif font" description="Uses a simple system font and removes decorative headings." />
        <PreferenceSwitch checked={settings.lineSpacing === 'spacious'} onChange={(value) => update('lineSpacing', value ? 'spacious' : 'standard')} icon={Move} label="Spacious text" description="Adds line height and letter spacing for easier reading." />
        <PreferenceSwitch checked={settings.underlineLinks} onChange={(value) => update('underlineLinks', value)} icon={Link2} label="Underline text links" description="Makes links recognizable without relying on color alone." />
        <PreferenceSwitch checked={settings.strongFocus} onChange={(value) => update('strongFocus', value)} icon={Focus} label="Strong keyboard focus" description="Shows a thicker focus outline while navigating with a keyboard." />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <p aria-live="polite" className="flex min-h-6 items-center gap-2 text-xs font-semibold text-sage">
          {saved ? <><Check className="h-4 w-4" aria-hidden="true" /> Preferences applied</> : 'Changes apply immediately on this device.'}
        </p>
        <button type="button" onClick={resetAccessibility} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm font-semibold text-espresso/65 hover:border-terracotta/35 hover:text-terracotta">
          <RefreshCcw className="h-4 w-4" aria-hidden="true" /> Reset accessibility
        </button>
      </div>
    </section>
  );
}
