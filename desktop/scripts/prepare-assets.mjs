// Copies the shared Personality Prism logo into desktop/build/icon.png.
//
// electron-builder reads build/icon.png and converts it to the .ico (Windows)
// and .icns (macOS) formats itself. The file is generated here so the desktop
// workspace never keeps a second copy of the binary in git.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const desktopRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(desktopRoot, '..', 'pansophy-original', 'public', 'pansophy-logo.png');
const targetDir = resolve(desktopRoot, 'build');
const target = resolve(targetDir, 'icon.png');

const png = readFileSync(source);
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);

if (width < 512 || height < 512) {
  console.error(`[prepare-assets] icon must be at least 512x512, got ${width}x${height}`);
  process.exit(1);
}

mkdirSync(targetDir, { recursive: true });
copyFileSync(source, target);

console.log(`[prepare-assets] ${width}x${height} logo copied to desktop/build/icon.png`);
