import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = (relativePath) =>
  readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');

// The top-left header (mobile top bar and desktop nav) used to stack a bold
// red "Assessments" line under "Personality Prism", so the brand mark read as
// two words instead of one. Both header variants must now show the brand
// name alone, and the desktop row must still carry all six nav destinations
// plus the account area without duplicating that removed label anywhere.
test('the site header shows the brand name alone, with no Assessments sub-label', () => {
  const layout = source('src/Layout.jsx');
  const headerStart = layout.indexOf('<header');
  const headerEnd = layout.indexOf('</header>') + '</header>'.length;
  const header = layout.slice(headerStart, headerEnd);

  assert.ok(headerStart >= 0 && headerEnd > headerStart, 'the header element must exist');
  assert.doesNotMatch(header, />Assessments</, 'no Assessments sub-label inside the header');
  assert.match(header, />Personality Prism</, 'the brand name itself must still render');

  const mobileBrandAt = header.indexOf('Personality Prism');
  const desktopBrandAt = header.indexOf('Personality Prism', mobileBrandAt + 1);
  assert.ok(mobileBrandAt >= 0, 'mobile top bar shows the brand name');
  assert.ok(desktopBrandAt > mobileBrandAt, 'desktop nav shows the brand name too');

  // The six primary destinations still sit in a single row next to the brand
  // and account area, independent from the removed sub-label.
  const navLinksAt = layout.indexOf('const NAV_LINKS');
  const navLinksBlock = layout.slice(navLinksAt, layout.indexOf('];', navLinksAt));
  for (const label of ['Frameworks', 'Tests', 'AI Hub', 'Pricing', 'About', 'Help']) {
    assert.match(navLinksBlock, new RegExp(`label: '${label}'`), `${label} is a header destination`);
  }
});

test('the desktop footer brand mark is unaffected by the header cleanup', () => {
  const layout = source('src/Layout.jsx');
  const footerStart = layout.indexOf('<footer');
  const footer = layout.slice(footerStart);
  assert.match(footer, /Personality Prism/, 'footer keeps its own brand mark');
});
