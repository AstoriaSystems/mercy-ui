// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const { themes, accents } = JSON.parse(await readFile('tokens.json', 'utf8'));
const stylesheet = await readFile('dist/mercy.css', 'utf8');

const TEXT_CONTRAST = 4.5;
const CONTROL_CONTRAST = 3;

const backgrounds = ['canvas', 'surface', 'raised', 'subtle', 'hover'];
const textColors = ['text', 'text-2', 'muted', 'accent-text'];
const textPairs = [
  ...backgrounds.flatMap((background) => textColors.map((color) => [color, background])),
  ['text', 'accent-soft'],
  ['accent-text', 'accent-soft'],
  ['on-primary', 'primary'],
  ['on-primary', 'primary-hover'],
  ['on-primary', 'danger-fill'],
  ['on-primary', 'danger-fill-hover'],
  ['warn', 'warn-soft'],
  ['danger', 'danger-soft'],
  ['danger', 'surface'],
  ['danger', 'raised'],
  ['text', 'warn-soft'],
  ['text', 'danger-soft'],
];
const controlPairs = [
  ...Array.from({ length: 8 }, (_, index) => [`chart-${index + 1}`, 'surface']),
  ['control-line', 'surface'],
  ['accent', 'surface'],
  ['accent', 'canvas'],
  ['ok', 'surface'],
  ['info', 'surface'],
];

for (const [name, colors] of allCombinations()) {
  test(`${name}: text and controls have enough contrast`, () => {
    assertContrast(colors, textPairs, TEXT_CONTRAST);
    assertContrast(colors, controlPairs, CONTROL_CONTRAST);
  });
}

test('all themes define the same colours', () => {
  const expected = Object.keys(themes.light).sort();
  for (const theme of Object.values(themes)) assert.deepEqual(Object.keys(theme).sort(), expected);
});

test('components take colours from custom properties only', async () => {
  const components = stylesheet.slice(stylesheet.indexOf('/* Base */'));
  assert.ok(components.startsWith('/* Base */'));
  assert.equal(components.match(/#[0-9a-f]{3,8}\b/gi), null);
});

test('all custom properties are defined', () => {
  for (const [, name] of stylesheet.matchAll(/var\((--mc-[a-z0-9-]+)\)/g)) {
    assert.ok(stylesheet.includes(`${name}:`), name);
  }
});

/** Every theme with the default and with each other accent. */
function allCombinations() {
  return Object.entries(themes).flatMap(([themeName, theme]) => [
    [themeName, theme],
    ...Object.entries(accents).map(([accentName, accent]) => [
      `${themeName}, ${accentName}`,
      { ...theme, ...accent[theme.scheme] },
    ]),
  ]);
}

function assertContrast(colors, pairs, minimum) {
  for (const [foreground, background] of pairs) {
    const ratio = contrast(colors[foreground], colors[background]);
    assert.ok(ratio >= minimum, `${foreground} on ${background}: ${ratio.toFixed(2)}`);
  }
}

/** Contrast ratio as defined by WCAG 2. */
function contrast(first, second) {
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

function luminance(hex) {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}
