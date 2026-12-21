import { personalityTypes } from '@/components/test/personalityData';

// Helpers that keep the internal four-letter data keys (used as stable
// identifiers inside personalityData) from ever appearing in customer-facing
// URLs or labels. Public links use the descriptive profile name instead.

const nameToCodeMap = Object.fromEntries(
  Object.entries(personalityTypes).map(([code, data]) => [data.name, code]),
);

export const codeToName = (code) => personalityTypes[code]?.name || '';

export const nameToCode = (name) => nameToCodeMap[name] || '';

// Build a public profile link that uses the descriptive name, never the code.
export const profileDetailUrl = (code) =>
  `/TypeDetail?profile=${encodeURIComponent(personalityTypes[code]?.name || code)}`;

// Resolve a profile code from URL params. New links use ?profile=<name>;
// a legacy ?type=<code> fallback is supported internally for old bookmarks.
export const resolveProfileCode = (params) => {
  const name = params.get('profile');
  if (name) return nameToCode(name);
  return params.get('type') || '';
};