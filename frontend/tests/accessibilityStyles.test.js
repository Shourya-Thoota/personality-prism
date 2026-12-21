import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');

function relativeLuminance(hex) {
  const values = hex.match(/[0-9a-f]{2}/gi).map((value) => Number.parseInt(value, 16) / 255);
  const linear = values.map((value) => (
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  ));
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(first, second) {
  const values = [relativeLuminance(first), relativeLuminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test('dark high-contrast semantic colors meet text and boundary ratios', () => {
  const darkCard = '#302721';
  const sage = '#d6e8bd';
  const gold = '#ffe08a';
  const boundary = '#b8aa9c';

  assert.ok(contrastRatio(sage, darkCard) >= 4.5);
  assert.ok(contrastRatio(gold, darkCard) >= 4.5);
  assert.ok(contrastRatio(boundary, darkCard) >= 3);

  assert.match(css, /html\.dark\.a11y-high-contrast \.text-sage\s*{[^}]*#d6e8bd/is);
  assert.match(css, /html\.dark\.a11y-high-contrast \.text-gold\s*{[^}]*#ffe08a/is);
  assert.match(css, /html\.dark\.a11y-high-contrast \.border-espresso\\\/10[\s\S]*?#b8aa9c/is);
});

test('underlined-links mode explicitly exempts semantic card links', () => {
  assert.match(css, /a:not\(\[role="button"\]\):not\(\[data-card-link\]\)/);
  assert.match(css, /a\[data-card-link\]\s*{[^}]*text-decoration:\s*none/is);
});
