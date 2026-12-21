import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = (relativePath) => readFileSync(path.join(root, relativePath), 'utf8');

test('external links use same-window navigation in the mobile app and new tabs on the web', () => {
  const files = [
    source('src/components/ConsentModal.jsx'),
    source('src/components/results/BookCoachingSession.jsx'),
  ];

  for (const contents of files) {
    assert.match(contents, /import \{ isMobileApp \} from ['"]@\/utils\/mobileApp['"]/);
    assert.match(contents, /if \(!isMobileApp\(\)\) return;/);
    assert.match(contents, /event\.preventDefault\(\);/);
    assert.match(contents, /window\.location\.href = event\.currentTarget\.href;/);
    assert.match(contents, /target=\{mobileApp \? undefined : ['"]_blank['"]\}/);
  }
});
