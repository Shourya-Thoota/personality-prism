import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = (relativePath) =>
  readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');

test('mobile foundations enforce dynamic height, readable body copy, and touch targets', () => {
  const css = source('src/index.css');
  assert.match(css, /@media \(max-width: 767px\)[\s\S]*?min-height:\s*100dvh/);
  assert.match(css, /body \{\s*font-size:\s*16px/);
  assert.match(css, /\.text-sm \{\s*font-size:\s*1rem/);
  assert.match(css, /button,[\s\S]*?min-width:\s*44px;[\s\S]*?min-height:\s*44px/);
  assert.match(css, /overflow-x:\s*clip/);
});

test('remaining result and history screens use calm mobile cards while restoring desktop sizing', () => {
  for (const file of ['src/pages/BigFiveResults.jsx', 'src/pages/EnneagramResults.jsx']) {
    const page = source(file);
    assert.match(page, /min-h-dvh[^"\n]*md:min-h-screen/);
    assert.match(page, /from-terracotta\/30 to-gold\/30[^"\n]*md:hidden/);
    assert.match(page, /min-h-12[^"\n]*bg-espresso[^"\n]*md:min-h-0[^"\n]*md:bg-terracotta/);
    assert.match(page, /md:rounded-3xl[^"\n]*md:border-border[^"\n]*md:p-8/);
  }

  const summary = source('src/components/results/TestSummaryTable.jsx');
  const history = source('src/pages/TestHistory.jsx');
  assert.match(summary, /divide-y divide-espresso\/10 md:hidden/);
  assert.match(summary, /<table className="hidden w-full text-sm md:table">/);
  assert.match(summary, /min-h-\[76px\]/);
  assert.match(history, /min-h-dvh[^"\n]*md:min-h-screen/);
  assert.match(history, /bg-card[^"\n]*md:bg-gradient-to-br/);
});

test('detail navigation stays touch friendly and never squeezes long labels on mobile', () => {
  const detailFiles = [
    'src/pages/TypeDetail.jsx',
    'src/pages/EnneagramTypeDetail.jsx',
    'src/pages/BigFiveTraitDetail.jsx',
    'src/pages/HexacoFactorDetail.jsx',
    'src/pages/SixteenpfFactorDetail.jsx',
    'src/pages/HpiTypeDetail.jsx',
    'src/pages/DiscTypeDetail.jsx',
    'src/pages/WellbeingTypeDetail.jsx',
  ];

  for (const file of detailFiles) {
    const page = source(file);
    assert.match(page, /flex flex-col gap-2 border-t[^"\n]*md:flex-row/);
    assert.match(page, /min-h-11 w-full min-w-0/);
    assert.doesNotMatch(page, /hidden sm:flex/);
    assert.match(page, /inline-flex min-h-11[^"\n]*md:min-h-0/);
  }
});

test('mobile secondary hubs avoid desktop sidebars and horizontal chip rows', () => {
  const settings = source('src/pages/Settings.jsx');
  const aiHub = source('src/pages/AIHub.jsx');
  const allTypes = source('src/pages/AllTypes.jsx');
  const actionStudio = source('src/pages/AIActionStudio.jsx');

  assert.match(settings, /function MobileSettingsPicker/);
  assert.match(settings, /min-h-12/);
  assert.match(aiHub, /data-ai-hub-variant="mobile"/);
  assert.match(allTypes, /data-all-types-variant="mobile"/);
  assert.match(actionStudio, /grid w-full grid-cols-1 gap-2 sm:grid-cols-2 md:flex/);
  assert.doesNotMatch(actionStudio.slice(0, actionStudio.indexOf('md:overflow-x-auto') + 1), /overflow-x-auto/);
});
