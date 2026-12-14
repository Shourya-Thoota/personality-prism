// Builds the web bundle for the Android wrapper and copies it into www/.
//
// The banner rule in src/utils/mobileApp.js is fail-closed: a native build must
// be compiled with VITE_GOOGLE_PLAY_BUILD=true (the same flag build-play.mjs
// uses) so MobileAppNotice and every purchase surface stay closed from the
// first line of app JavaScript. The Capacitor bridge alone is a second signal,
// not a replacement for the compile-time one.
//
// The bundle is built by the repo-root `npm run build` script, which already
// knows how to reach Vite inside pansophy-original.

import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const androidRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = resolve(androidRoot, '..');
const buildDir = resolve(repoRoot, 'build');
const webDir = resolve(androidRoot, 'www');

const env = { ...process.env, VITE_GOOGLE_PLAY_BUILD: 'true' };

console.log('[prepare-web] building web assets with VITE_GOOGLE_PLAY_BUILD=true');

const build = spawnSync('npm', ['run', 'build'], {
  cwd: repoRoot,
  env,
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

if (build.status !== 0) {
  console.error('[prepare-web] FAILED: npm run build');
  process.exit(build.status ?? 1);
}

if (!existsSync(resolve(buildDir, 'index.html'))) {
  console.error(`[prepare-web] FAILED: no index.html in ${buildDir}`);
  process.exit(1);
}

rmSync(webDir, { recursive: true, force: true });
cpSync(buildDir, webDir, { recursive: true });

const entries = readdirSync(webDir);
console.log(`[prepare-web] copied ${entries.length} entries to android-app/www`);
console.log('[prepare-web] native-wrapper mode is enabled for this bundle.');
