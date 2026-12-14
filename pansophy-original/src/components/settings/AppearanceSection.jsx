import React, { useState, useEffect } from 'react';
import { Check, Sun, Moon, Monitor, Info } from "lucide-react";

export const APPEARANCE_KEY = 'app_appearance_settings';

export const DEFAULT_APPEARANCE = {
  fontSize: 'medium',
  accent: 'terracotta',
  theme: 'system',
  highContrast: false,
  motion: 'system',
  readableFont: false,
  lineSpacing: 'standard',
  underlineLinks: false,
  strongFocus: false,
};

const ACCENT_COLORS = {
  terracotta: { primary: '#C0573B', light: '#FBE9E3', border: '#E3A48F', text: '#A0452E', dark: '#8a3a28' },
  violet: { primary: '#7c3aed', light: '#ede9fe', border: '#c4b5fd', text: '#6d28d9', dark: '#4c1d95' },
  blue:   { primary: '#2563eb', light: '#dbeafe', border: '#93c5fd', text: '#1d4ed8', dark: '#1e3a8a' },
  emerald:{ primary: '#059669', light: '#d1fae5', border: '#6ee7b7', text: '#047857', dark: '#064e3b' },
  rose:   { primary: '#e11d48', light: '#ffe4e6', border: '#fda4af', text: '#be123c', dark: '#881337' },
  amber:  { primary: '#d97706', light: '#fef3c7', border: '#fcd34d', text: '#b45309', dark: '#78350f' },
  sky:    { primary: '#0284c7', light: '#e0f2fe', border: '#7dd3fc', text: '#0369a1', dark: '#0c4a6e' },
};

const hexToRgb = (hex) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const n = parseInt(full, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};

export function applyAppearance(settings) {
  const s = { ...DEFAULT_APPEARANCE, ...settings };
  const accent = ACCENT_COLORS[s.accent] || ACCENT_COLORS.terracotta;

  // Inject accent CSS variables
  let accentTag = document.getElementById('app-accent-style');
  if (!accentTag) {
    accentTag = document.createElement('style');
    accentTag.id = 'app-accent-style';
    document.head.appendChild(accentTag);
  }
  accentTag.textContent = `
    :root {
      --accent-primary: ${accent.primary};
      --accent-light: ${accent.light};
      --accent-border: ${accent.border};
      --accent-text: ${accent.text};
      --accent-dark: ${accent.dark};
      --terracotta-rgb: ${hexToRgb(accent.primary)};
    }

    /* ── Theme / dark mode ── */
    .accent-bg { background-color: var(--accent-primary) !important; }
    .accent-light-bg { background-color: var(--accent-light) !important; }
    .accent-text { color: var(--accent-text) !important; }
    .accent-border { border-color: var(--accent-border) !important; }

    /* Override violet with accent color */
    .bg-violet-600, .bg-violet-500 { background-color: var(--accent-primary) !important; }
    .hover\\:bg-violet-700:hover { background-color: var(--accent-dark) !important; }
    .bg-violet-50 { background-color: var(--accent-light) !important; }
    .text-violet-600, .text-violet-700 { color: var(--accent-text) !important; }
    .border-violet-500, .border-violet-200 { border-color: var(--accent-border) !important; }
    .from-violet-500 { --tw-gradient-from: var(--accent-primary) !important; }
    .to-purple-600 { --tw-gradient-to: var(--accent-dark) !important; }
    .ring-violet-500 { --tw-ring-color: var(--accent-primary) !important; }
  `;

  // Font size: scale the html root so all rem-based sizes scale proportionally
  const fontScaleMap = { small: '13px', medium: '16px', large: '19px', extraLarge: '21px' };
  const basePx = fontScaleMap[s.fontSize] || '16px';
  const mobileBasePx = `${Math.max(16, Number.parseInt(basePx, 10) || 16)}px`;

  let fontTag = document.getElementById('app-font-style');
  if (!fontTag) {
    fontTag = document.createElement('style');
    fontTag.id = 'app-font-style';
    document.head.appendChild(fontTag);
  }
  fontTag.textContent = `
    html { font-size: ${basePx} !important; }
    @media (max-width: 767px) {
      html { font-size: ${mobileBasePx} !important; }
    }
  `;

  // ── Dark mode: follow manual override, or system preference when none ──
  const mode = ['light', 'dark', 'system'].includes(s.theme) ? s.theme : 'system';
  const rootEl = document.documentElement;
  const setDark = (isDark) => rootEl.classList.toggle('dark', !!isDark);

  if (mode === 'system') {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    setDark(mq.matches);
    if (!window.__pansophy_theme_mq) {
      window.__pansophy_theme_mq = true;
      mq.addEventListener('change', (e) => {
        try {
          const stored = JSON.parse(localStorage.getItem(APPEARANCE_KEY) || '{}');
          if (!stored.theme || stored.theme === 'system') {
            document.documentElement.classList.toggle('dark', e.matches);
          }
        } catch (err) {}
      });
    }
  } else {
    setDark(mode === 'dark');
  }

  rootEl.classList.toggle('a11y-high-contrast', Boolean(s.highContrast));
  rootEl.classList.toggle('a11y-readable-font', Boolean(s.readableFont));
  rootEl.classList.toggle('a11y-spacious-text', s.lineSpacing === 'spacious');
  rootEl.classList.toggle('a11y-underline-links', Boolean(s.underlineLinks));
  rootEl.classList.toggle('a11y-strong-focus', Boolean(s.strongFocus));

  const motionPreference = ['system', 'reduce', 'full'].includes(s.motion) ? s.motion : 'system';
  const applyReducedMotion = () => {
    const shouldReduce = motionPreference === 'reduce' || (
      motionPreference === 'system' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
    rootEl.classList.toggle('a11y-reduce-motion', shouldReduce);
  };
  applyReducedMotion();
  window.dispatchEvent(new CustomEvent('pansophy-appearance-changed', { detail: s }));
}



const fontSizes = [
  { id: 'small', label: 'Small', sample: 'text-xs' },
  { id: 'medium', label: 'Medium', sample: 'text-sm' },
  { id: 'large', label: 'Large', sample: 'text-base' },
  { id: 'extraLarge', label: 'Extra large', sample: 'text-lg' },
];

const themeOptions = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'system', label: 'System', icon: Monitor },
  { id: 'dark', label: 'Dark', icon: Moon },
];

export default function AppearanceSection() {
  const [settings, setSettings] = useState(DEFAULT_APPEARANCE);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(APPEARANCE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setSettings({ ...DEFAULT_APPEARANCE, ...parsed });
      } catch (e) {}
    }
  }, []);

  const update = (key, value) => setSettings(s => ({ ...s, [key]: value }));

  const handleSave = () => {
    localStorage.setItem(APPEARANCE_KEY, JSON.stringify(settings));
    applyAppearance(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm p-6 space-y-7">
      <div>
        <h2 className="font-heading text-lg font-semibold text-espresso">Appearance</h2>
        <p className="text-sm text-espresso/60 mt-0.5">Customize the look and feel of the app.</p>
      </div>

      {/* Accent Color */}
      <div>
        <span className="block text-sm font-semibold text-espresso mb-3">Accent color</span>
        <div className="flex gap-2 flex-wrap">
          {Object.entries(ACCENT_COLORS).map(([id, color]) => (
            <button
              key={id}
              type="button"
              onClick={() => update('accent', id)}
              title={id.charAt(0).toUpperCase() + id.slice(1)}
              aria-label={`${id} accent color`}
              aria-pressed={settings.accent === id}
              className={`w-9 h-9 rounded-full border-4 transition-all ${
                settings.accent === id ? 'border-gray-800 scale-110 shadow-md' : 'border-transparent hover:scale-105'
              }`}
              style={{ backgroundColor: color.primary }}
            >
              {settings.accent === id && <Check className="w-4 h-4 text-white mx-auto" />}
            </button>
          ))}
        </div>
        <p className="text-xs text-espresso/45 mt-2">Changes the primary accent color throughout the app.</p>
      </div>

      {/* Theme */}
      <div>
        <span className="block text-sm font-semibold text-espresso mb-3">Theme</span>
        <div className="flex gap-3">
          {themeOptions.map(opt => {
            const I = opt.icon;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => update('theme', opt.id)}
                aria-pressed={settings.theme === opt.id}
                className={`flex-1 flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 transition-all ${
                  settings.theme === opt.id
                    ? 'border-terracotta bg-terracotta/10 text-terracotta'
                    : 'border-border text-espresso/65 hover:border-terracotta/30'
                }`}
              >
                <I className="w-4 h-4" />
                <span className="text-xs font-semibold">{opt.label}</span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-espresso/45 mt-2">Follows your system's dark mode by default.</p>
      </div>

      {/* Font Size */}
      <div>
        <span className="block text-sm font-semibold text-espresso mb-3">Text size</span>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {fontSizes.map(f => (
            <button
              key={f.id}
              type="button"
              onClick={() => update('fontSize', f.id)}
              aria-pressed={settings.fontSize === f.id}
              className={`flex-1 py-3 rounded-xl border-2 transition-all font-medium ${f.sample} ${
                settings.fontSize === f.id
                  ? 'border-terracotta bg-terracotta/10 text-terracotta'
                  : 'border-border text-espresso/65 hover:border-terracotta/30'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-espresso/45 mt-2">Changes the base text size across the app.</p>
      </div>

      {/* Preview */}
      <div className="rounded-xl border border-border p-4 bg-cream/60">
        <p className="text-xs text-espresso/50 mb-2 font-semibold uppercase tracking-wide">Live preview</p>
        <p className="text-espresso font-semibold" style={{ fontSize: settings.fontSize === 'small' ? '13px' : settings.fontSize === 'large' ? '19px' : settings.fontSize === 'extraLarge' ? '21px' : '16px' }}>The quick brown fox</p>
        <p className="text-espresso/60 mt-1" style={{ fontSize: settings.fontSize === 'small' ? '11px' : settings.fontSize === 'large' ? '16px' : settings.fontSize === 'extraLarge' ? '18px' : '13px' }}>Personality insights help you understand yourself better.</p>
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 p-3">
        <Info className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
        <p className="text-xs text-amber-700">You must click <strong>Save Preferences</strong> for any changes to take effect across the app.</p>
      </div>

      <button
        type="button"
        onClick={handleSave}
        className="w-full py-2.5 rounded-xl bg-terracotta hover:bg-terracotta/90 text-white text-sm font-semibold transition-all flex items-center justify-center gap-2"
      >
        {saved ? <><Check className="w-4 h-4" /> Saved!</> : 'Save Preferences'}
      </button>
    </div>
  );
}
