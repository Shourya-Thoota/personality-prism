// Creates and refreshes the Capacitor Android project.
//
// Steps: build the Play web bundle into www/, generate android/ on first run
// (the generated Gradle project is not committed), then copy the web assets and
// the Capacitor config into the native project.
//
// Requires Java 21 and an Android SDK. The GitHub Actions workflow
// (.github/workflows/build-apps.yml) provides both on ubuntu-latest.

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const androidRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const isWindows = process.platform === 'win32';

function run(label, command, args) {
  console.log(`\n[prepare-android] ${label}`);
  const result = spawnSync(command, args, {
    cwd: androidRoot,
    stdio: 'inherit',
    shell: isWindows,
  });

  if (result.status !== 0) {
    console.error(`[prepare-android] FAILED at: ${label}`);
    process.exit(result.status ?? 1);
  }
}

const capBin = join(androidRoot, 'node_modules', '.bin', isWindows ? 'cap.cmd' : 'cap');

if (!existsSync(capBin)) {
  console.error('[prepare-android] Capacitor CLI is missing. Run `npm ci` in android-app first.');
  process.exit(1);
}

run('build web assets', process.execPath, [join(androidRoot, 'scripts', 'prepare-web.mjs')]);

if (!existsSync(join(androidRoot, 'android'))) {
  run('create Android project', capBin, ['add', 'android']);
} else {
  console.log('\n[prepare-android] android/ already exists; skipping `cap add`.');
}

run('sync web assets and plugins', capBin, ['sync', 'android']);

if (!existsSync(join(androidRoot, 'android', 'gradlew'))) {
  console.error('[prepare-android] FAILED: android/gradlew is missing after sync.');
  process.exit(1);
}

console.log('\n[prepare-android] ready. Build the debug APK with:');
console.log('  cd android-app/android && ./gradlew assembleDebug');
