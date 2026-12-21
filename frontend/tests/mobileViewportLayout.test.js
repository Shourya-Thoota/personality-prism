import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = (relativePath) => readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');

test('journal entry actions stay inside the dynamic viewport and above the bottom safe area', () => {
  const modal = source('src/components/journal/AddEntryModal.jsx');

  assert.match(modal, /fixed inset-0[^"\n]*h-dvh/);
  assert.match(modal, /max-h-\[calc\(100dvh-2rem\)\]/);
  assert.match(modal, /className="flex min-h-0 flex-1 flex-col overflow-hidden"/);
  assert.match(modal, /min-h-0 flex-1[^"\n]*overflow-y-auto[^"\n]*overscroll-contain/);
  assert.match(modal, /paddingBottom: 'calc\(1rem \+ env\(safe-area-inset-bottom\)\)'/);
  assert.doesNotMatch(modal, /sticky bottom-0/);
});

test('the live journal dialog keeps its flex footer visible above keyboards and safe areas', () => {
  const dialog = source('src/components/journal/JournalEntryDialog.jsx');
  const dialogPrimitive = source('src/components/ui/dialog.jsx');

  assert.match(dialog, /max-h-\[min\(88dvh,52rem,calc\(100dvh-2rem\)\)\]/);
  assert.match(dialog, /className="flex min-h-0 flex-1 flex-col overflow-hidden"/);
  assert.match(dialog, /min-h-0 flex-1[^"\n]*overflow-y-auto[^"\n]*overscroll-contain/);
  assert.match(dialog, /<DialogFooter[\s\S]*?className="shrink-0/);
  assert.match(dialogPrimitive, /paddingBottom: "calc\(0px \+ env\(safe-area-inset-bottom, 0px\)\)"/);
  assert.doesNotMatch(dialog, /safe-area-inset-bottom/);
  assert.doesNotMatch(dialog, /(?:sticky|fixed) bottom-0/);
});

test('the journal filter fills narrow rows while retaining its desktop width', () => {
  const filterBar = source('src/components/journal/FilterBar.jsx');
  const journal = source('src/pages/Journal.jsx');
  const wrapperClasses = filterBar.match(/<div className="([^"]*sm:w-auto[^"]*)">/)?.[1] || '';
  const iconClasses = filterBar.match(/<Filter className="([^"]*)"/)?.[1] || '';
  const triggerClasses = filterBar.match(/triggerClassName="([^"]*)"/)?.[1] || '';

  assert.match(journal, /className="flex flex-col[^"\n]*sm:flex-row/);
  assert.match(wrapperClasses, /(?:^|\s)flex(?:\s|$)/);
  assert.match(wrapperClasses, /(?:^|\s)w-full(?:\s|$)/);
  assert.match(wrapperClasses, /(?:^|\s)min-w-0(?:\s|$)/);
  assert.match(wrapperClasses, /(?:^|\s)sm:w-auto(?:\s|$)/);
  assert.match(iconClasses, /(?:^|\s)shrink-0(?:\s|$)/);
  assert.match(triggerClasses, /(?:^|\s)min-w-0(?:\s|$)/);
  assert.match(triggerClasses, /(?:^|\s)flex-1(?:\s|$)/);
  assert.match(triggerClasses, /(?:^|\s)sm:w-\[170px\](?:\s|$)/);
  assert.match(triggerClasses, /(?:^|\s)sm:flex-none(?:\s|$)/);
  assert.doesNotMatch(triggerClasses, /(?:^|\s)w-\[170px\](?:\s|$)/);
});
