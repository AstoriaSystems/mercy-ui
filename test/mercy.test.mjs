import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const t = JSON.parse(readFileSync(new URL('../tokens.json', import.meta.url)));
const css = readFileSync(new URL('../dist/mercy.css', import.meta.url), 'utf8');
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const text = [];
for (const bg of ['canvas', 'surface', 'raised', 'subtle', 'hover']) for (const fg of ['text', 'text-2', 'muted', 'accent-text']) text.push([fg, bg]);
text.push(['text', 'accent-soft'], ['accent-text', 'accent-soft'], ['on-primary', 'primary'], ['on-primary', 'primary-hover'], ['on-primary', 'danger-fill'], ['on-primary', 'danger-fill-hover'], ['warn', 'warn-soft'], ['danger', 'danger-soft'], ['danger', 'surface'], ['danger', 'raised'], ['text', 'warn-soft'], ['text', 'danger-soft']);
const parts = [...Array.from({ length: 8 }, (_, i) => [`chart-${i + 1}`, 'surface']), ['control-line', 'surface'], ['accent', 'surface'], ['accent', 'canvas'], ['ok', 'surface'], ['info', 'surface']];
const themes = { ...t.themes };
for (const [k, th] of Object.entries(t.themes)) for (const [a, v] of Object.entries(t.accents)) themes[`${k}, ${a}`] = { ...th, ...v[th.scheme] };
for (const [name, th] of Object.entries(themes)) {
  test(`${name}: text reaches 4.5 : 1`, () => { for (const [f, g] of text) assert.ok(ratio(th[f], th[g]) >= 4.5, `${f} on ${g}: ${ratio(th[f], th[g]).toFixed(2)}`); });
  test(`${name}: controls and focus reach 3 : 1`, () => { for (const [f, g] of parts) assert.ok(ratio(th[f], th[g]) >= 3, `${f} on ${g}: ${ratio(th[f], th[g]).toFixed(2)}`); });
  test(`${name}: complete`, () => assert.deepEqual(Object.keys(th).sort(), Object.keys(t.themes.light).sort()));
}
test('components use tokens only, every variable exists', () => {
  const body = css.slice(css.indexOf('/* ---------- base'));
  assert.equal(body.match(/#[0-9a-f]{3,8}\b/gi), null);
  for (const [, v] of body.matchAll(/var\((--mc-[a-z0-9-]+)\)/g)) assert.ok(css.includes(`${v}:`), v);
});

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
test('examples and skill use existing classes only', () => {
  for (const f of ['docs/components.md', 'examples/orders.html', 'examples/dashboard.html', 'examples/planning.html', 'examples/login.html', 'skill/mercy-ui/SKILL.md', 'dist/examples.json'])
    for (const [, block] of read(f).matchAll(/class=\\?"([^"\\]+)/g))
      for (const c of block.split(/\s+/).filter((x) => x.startsWith('mc-'))) assert.ok(new RegExp(`\\.${c}(?![\\w-])`).test(css), `${f}: ${c}`);
});
test('skill metadata and instructions stay within size limits', () => {
  const s = read('skill/mercy-ui/SKILL.md');
  assert.match(s, /^---\nname: mercy-ui\n/);
  assert.ok(s.match(/^description: (.+)$/m)[1].length <= 200);
  assert.ok(read('dist/instructions.md').length < 8000);
});

test('axis ticks are round and cover the data', async () => {
  const { ticks } = await import('../mercy-charts.js');
  assert.deepEqual(ticks(0, 141), [0, 50, 100, 150]);
  assert.deepEqual(ticks(-3, 7), [-5, -2.5, 0, 2.5, 5, 7.5]);
  for (const [a, b] of [[0, 1], [0.12, 0.19], [5, 5], [-40, -3], [0, 98765]]) {
    const t2 = ticks(a, b);
    assert.ok(t2[0] <= a && t2.at(-1) >= b && t2.length <= 7, `${a} to ${b}: ${t2}`);
  }
});

test('time axis starts at full units and uses the finest level that fits', async () => {
  const { timeTicks } = await import('../mercy-charts.js');
  const days = Array.from({ length: 365 }, (_, i) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10));
  const months = timeTicks(days, 'en-GB', (at) => at.length <= 12);
  assert.equal(months.length, 12);
  assert.deepEqual(months.slice(0, 3), [[0, '2026'], [31, 'Feb'], [59, 'Mar']]);
  const times = Array.from({ length: 144 }, (_, i) => new Date(Date.UTC(2027, 0, 14, 0, i * 10)).toISOString().slice(0, 16));
  assert.deepEqual(timeTicks(times, 'en-GB', (at) => at.length <= 4).map(([, l]) => l), ['00:00', '06:00', '12:00', '18:00']);
  assert.deepEqual(timeTicks([], 'en-GB', () => true), []);
});
test('thinning keeps first, last, lowest and highest value', async () => {
  const { thin } = await import('../mercy-charts.js');
  const values = Array.from({ length: 20000 }, (_, i) => Math.sin(i / 300));
  values[7777] = 9;
  values[12345] = -9;
  const out = thin(values.map((_, i) => i), values, (i) => i / 40);
  assert.ok(out.length <= 2000);
  for (const i of [0, 7777, 12345, 19999]) assert.ok(out.includes(i), String(i));
  assert.deepEqual(out, [...new Set(out)].sort((a, b) => a - b));
});
