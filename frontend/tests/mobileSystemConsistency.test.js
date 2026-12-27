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

test('current result, history, and framework detail screens stay calm on mobile and restore desktop sizing', () => {
  for (const file of ['src/pages/TraitMosaicResults.jsx', 'src/pages/ValuesCompassResults.jsx']) {
    const page = source(file);
    assert.match(page, /min-h-dvh bg-cream[^"\n]*md:min-h-screen/);
    assert.match(page, /min-h-12[^"\n]*md:min-h-0[^"\n]*md:bg-terracotta/);
    assert.match(page, /md:rounded-2xl[^"\n]*md:hover:bg-terracotta/);
  }

  const summary = source('src/components/results/TestSummaryTable.jsx');
  const history = source('src/pages/TestHistory.jsx');
  assert.match(summary, /from '@\/utils\/frameworks'/);
  assert.match(summary, /divide-y divide-espresso\/10 md:hidden/);
  assert.match(summary, /<table className="hidden w-full text-sm md:table">/);
  assert.match(summary, /min-h-\[76px\]/);
  assert.match(history, /min-h-dvh[^"\n]*md:min-h-screen/);
  assert.match(history, /RETIRED_LABEL = 'Retired assessment'/);
  assert.match(history, /data-retired-result="true"/);

  const detail = source('src/pages/FrameworkTypeDetail.jsx');
  assert.match(detail, /const \{ frameworkId, typeId \} = useParams\(\)/);
  assert.match(detail, /min-h-11 w-full min-w-0/);
  assert.match(detail, /md:min-h-0 md:w-auto md:rounded-xl/);
  assert.match(detail, /md:rounded-none md:px-0/);
  assert.match(detail, /createPageUrl\(framework\.testPage\)/);
  assert.doesNotMatch(detail, /hidden sm:flex/);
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
