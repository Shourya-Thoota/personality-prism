import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const srcRoot = join(root, 'src');

// Pages whose route file was never built and must never be linked to.
const DEAD_PAGES = ['InsightsHub', 'GrowthTrends', 'CompatibilityLab', 'Methodology'];

function read(rel) {
  return readFileSync(join(root, rel), 'utf8');
}

function listSrcFiles(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) listSrcFiles(full, acc);
    else if (/\.(jsx|js)$/.test(extname(full))) acc.push(full);
  }
  return acc;
}

function segmentOf(raw) {
  return String(raw)
    .split('?')[0]
    .split('${')[0]
    .split('#')[0];
}

// Build the set of actually-routed segments: (PAGES keys minus the manual
// exclusion set) ∪ explicit `<Route path="/X">` declarations. A page that sits
// in PAGES but is excluded from the dynamic loop AND has no explicit route
// (e.g. Home, QuestionAnalysis) is NOT routed, so linking to it must fail.
function buildValidRoutes() {
  const routes = new Set();

  const pagesConfig = read('src/pages.config.js');
  // Use the last occurrence — the doc comment above also contains an example
  // `export const PAGES =` block; only the final declaration is the real one.
  const pagesBlock = pagesConfig.split('export const PAGES =').pop() || '';
  const pagesKeys = new Set();
  let m;
  const keyRe = /^ {4}"([A-Za-z0-9_-]+)":/gm;
  while ((m = keyRe.exec(pagesBlock))) pagesKeys.add(m[1]);

  const app = read('src/App.jsx');
  const excluded = new Set();
  const setBlockRe = /new Set\(\[([\s\S]*?)\]\)/g;
  while ((m = setBlockRe.exec(app))) {
    const itemRe = /['"]([A-Za-z0-9_]+)['"]/g;
    let im;
    while ((im = itemRe.exec(m[1]))) excluded.add(im[1]);
  }

  for (const key of pagesKeys) {
    if (!excluded.has(key)) routes.add(key);
  }

  const pathRe = /path="\/([A-Za-z0-9_-]+)"/g;
  while ((m = pathRe.exec(app))) routes.add(m[1]);

  return routes;
}

function extractTargets(text) {
  const out = [];
  const cpuRe = /createPageUrl\(\s*(['"`])([^'"`]+)\1/g;
  const pathRe = /\bto=["']\/([^"'#]+)["']|\bnavigate\(\s*["']\/([^"'#]+)["']/g;
  let m;
  while ((m = cpuRe.exec(text))) out.push({ kind: 'name', raw: m[2] });
  while ((m = pathRe.exec(text))) out.push({ kind: 'path', raw: '/' + (m[1] || m[2]) });
  return out;
}

test('every customer-facing navigation target resolves to a defined route', () => {
  const validRoutes = buildValidRoutes();
  const violations = [];

  for (const file of listSrcFiles(srcRoot)) {
    const text = readFileSync(file, 'utf8');
    for (const t of extractTargets(text)) {
      let name;
      if (t.kind === 'name') {
        name = segmentOf(t.raw);
        if (!name || name.includes('/') || /^(https?:|mailto:|tel:)/.test(name)) continue;
      } else {
        const seg = segmentOf(t.raw).replace(/^\//, '').split('/')[0];
        if (!seg) continue;
        name = seg;
      }
      if (DEAD_PAGES.includes(name)) {
        violations.push(`${relative(root, file)} -> ${name} (dead page)`);
      } else if (!validRoutes.has(name)) {
        violations.push(`${relative(root, file)} -> ${name} (no route)`);
      }
    }
  }

  const unique = [...new Set(violations)];
  assert.strictEqual(unique.length, 0, `Unroutable navigation targets:\n${unique.join('\n')}`);
});

test('the removed navigation tracker is gone and no source references its placeholder pages', () => {
  assert.equal(existsSync(join(root, 'src/lib/NavigationTracker.jsx')), false,
    'NavigationTracker must stay deleted with the removed platform');
  for (const file of listSrcFiles(srcRoot)) {
    const text = readFileSync(file, 'utf8');
    for (const dead of DEAD_PAGES) {
      const linked = [
        `createPageUrl('${dead}')`,
        `createPageUrl("${dead}")`,
        `'/${dead}'`,
        `"/${dead}"`,
        `${dead}:`,
      ];
      assert.ok(!linked.some((target) => text.includes(target)),
        `${relative(root, file)} still links to the removed page ${dead}`);
    }
  }
});

test('DevelopmentGoals back link points to a real hub, not the removed InsightsHub', () => {
  const goals = read('src/pages/DevelopmentGoals.jsx');
  assert.doesNotMatch(goals, /createPageUrl\(['"]InsightsHub['"]\)/);
  assert.match(goals, /createPageUrl\(['"]AIHub['"]\)/);
});

test('pricing surfaces no longer advertise the unreachable compatibility or combined report features', () => {
  const blocked = [
    'Compatibility Calculator',
    'combined AI Personality Report',
    'AI Personality Report',
    'all future AI features',
    'All future tests included',
    'Priority access to new AI features',
  ];
  const surfaces = [
    'src/pages/Pricing.jsx',
    'src/components/PaywallGate.jsx',
    'src/components/PaymentMethodModal.jsx',
  ].map(read).join('\n');
  for (const phrase of blocked) {
    assert.doesNotMatch(surfaces, new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `paid surface still advertises: ${phrase}`);
  }
});