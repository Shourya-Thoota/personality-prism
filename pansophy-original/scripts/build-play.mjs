// Builds the bundle intended for the native Google Play wrapper.
//
// The only supported way to produce the store build. It forces
// VITE_GOOGLE_PLAY_BUILD=true so `isMobileApp()` returns true from the first
// line of app JavaScript. Pricing now uses that signal for an explicit website
// checkout handoff; this build step does NOT implement or certify Google Play's
// external-links / external-payments program requirements. Complete the native
// Play Billing eligibility, launch, token, and reporting integration described
// in GOOGLE_PLAY_RELEASE_CHECKLIST.md before submitting an AAB.
//
// Order matters: the release preflight runs first with --target=play, so a
// misconfigured environment fails before any artifact is written to dist/.

import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const env = { ...process.env, VITE_GOOGLE_PLAY_BUILD: 'true' };

function run(label, args) {
  console.log(`\n[build-play] ${label}`);
  const result = spawnSync('npm', args, {
    cwd: root,
    env,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  if (result.status !== 0) {
    console.error(`[build-play] FAILED at: ${label}`);
    process.exit(result.status ?? 1);
  }
}

run('release preflight (--target=play)', ['run', 'release:env:play']);
run('vite build', ['run', 'build']);

console.log('\n[build-play] Google Play bundle written to dist/.');
console.log('[build-play] VITE_GOOGLE_PLAY_BUILD=true — native-wrapper behavior is enabled.');
console.log('[build-play] WARNING: complete GOOGLE_PLAY_RELEASE_CHECKLIST.md external-payment requirements before Play submission.');
console.log('[build-play] Do NOT deploy this dist/ to the website. Run `npm run build` for web.');
