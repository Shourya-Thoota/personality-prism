import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Guards the migration itself: the frontend must reach the Express API only,
// through the shared client, and the removed platforms must stay removed.

const sourceRoot = fileURLToPath(new URL('../src/', import.meta.url));

async function sourceFiles(directory = sourceRoot) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await sourceFiles(full));
    else if (/\.(js|jsx|css)$/.test(entry.name)) files.push(full);
  }
  return files;
}

async function readAll() {
  const files = await sourceFiles();
  const contents = await Promise.all(files.map(async (file) => [file, await readFile(file, 'utf8')]));
  return { files, contents };
}

test('no removed platform code or PayPal remains in the frontend source', async () => {
  const { contents } = await readAll();
  const removed = /@supabase|@base44|base44Client|lib\/supabase|\bpaypal\b/i;
  const offenders = contents
    .filter(([, text]) => removed.test(text))
    .map(([file]) => file.replace(sourceRoot, ''));
  assert.deepEqual(offenders, []);
});

test('every page talks to the app through the shared API client', async () => {
  const client = await readFile(new URL('../src/lib/apiClient.js', import.meta.url), 'utf8');
  assert.match(client, /const API_ROOT = '\/api'/);
  assert.match(client, /credentials: 'include'/);
  assert.match(client, /class ApiError/);
});

test('auth uses the Better Auth client and no hand-rolled auth fetch', async () => {
  const client = await readFile(new URL('../src/lib/authClient.js', import.meta.url), 'utf8');
  assert.match(client, /createAuthClient/);
  assert.match(client, /basePath: '\/api\/auth'/);
  assert.match(client, /emailOTPClient\(\)/);
  assert.match(client, /twoFactorClient\(/);
  assert.match(client, /x-captcha-response/);

  const context = await readFile(new URL('../src/lib/AuthContext.jsx', import.meta.url), 'utf8');
  assert.match(context, /authClient\.useSession\(\)/);
  assert.doesNotMatch(context, /localStorage\.getItem\('token'\)/);
});

test('account deletion sends the confirmation payload and export uses the API', async () => {
  const [privacy, account, deletion] = await Promise.all([
    readFile(new URL('../src/components/settings/PrivacySection.jsx', import.meta.url), 'utf8'),
    readFile(new URL('../src/components/settings/AccountSection.jsx', import.meta.url), 'utf8'),
    readFile(new URL('../src/pages/DeleteAccount.jsx', import.meta.url), 'utf8'),
  ]);
  assert.match(privacy, /api\.get\('\/account\/export'\)/);
  assert.match(account, /deleteConfirmation !== 'DELETE'/);
  assert.match(account, /api\.delete\('\/account', \{ confirmation: deleteConfirmation \}\)/);
  assert.match(deletion, /api\.delete\('\/account', \{ confirmation \}\)/);
  assert.match(deletion, /typedValue !== 'DELETE'|confirmation !== 'DELETE'/);
});

test('AI features call the native AI endpoints', async () => {
  const [coach, studio, prompts] = await Promise.all([
    readFile(new URL('../src/lib/aiCoachReply.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/pages/AIActionStudio.jsx', import.meta.url), 'utf8'),
    readFile(new URL('../src/components/journal/JournalPrompts.jsx', import.meta.url), 'utf8'),
  ]);
  assert.match(coach, /\/ai\/coach/);
  assert.match(studio, /\/ai\/action-studio/);
  assert.match(studio, /\/ai\/report/);
  assert.match(prompts, /\/ai\/journal-prompts/);
});

test('every framework saves through the unified results client', async () => {
  const pages = (await sourceFiles(join(sourceRoot, 'pages')))
    .filter((file) => /Test\.jsx$/.test(file) && !/\/Test\.jsx$/.test(file));
  assert.equal(pages.length, 16);
  for (const page of pages) {
    const source = await readFile(page, 'utf8');
    assert.match(source, /saveResult\(/, `${page} must save through /api/results`);
  }
});
