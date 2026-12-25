// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { readFile } from 'node:fs/promises';

const SCALES = [110, 120, 130];
const FILE_HEADER = /^\/\*\n \* Copyright[\s\S]*?\*\/\n+/;

/** Combines the custom properties from tokens.json with the files in src/styles. */
export async function createStylesheet(tokens) {
  const index = await readFile('src/styles/index.css', 'utf8');
  const files = [...index.matchAll(/^@import ['"](.+?)['"];$/gm)].map((match) => match[1]);
  const components = await Promise.all(
    files.map(async (file) => {
      const css = await readFile(`src/styles/${file}`, 'utf8');
      return css.replace(FILE_HEADER, '');
    }),
  );
  return `${createTokenRules(tokens)}\n\n${components.join('\n')}`;
}

function createTokenRules({ themes, accents, radius, space, size, font }) {
  const { row, ...sizes } = size;
  const general = {
    ...prefixKeys('radius', radius),
    ...prefixKeys('space', space),
    ...prefixKeys('size', sizes),
    ...prefixKeys('font', font),
    row,
    control: '30px',
    text: '.8125rem',
  };
  const accentRules = (scheme, getSelector) =>
    Object.entries(accents)
      .map(([name, colors]) => rule(getSelector(name), colors[scheme]))
      .join('\n');

  return [
    rule(':root', general),
    rule(':root,\n[data-mc-theme="light"]', themeProperties(themes.light)),
    atRule(
      '@media (prefers-color-scheme: dark)',
      rule(':root:not([data-mc-theme])', themeProperties(themes.dark)),
    ),
    ...['soft', 'warm', 'dim', 'dark'].map((name) =>
      rule(`[data-mc-theme="${name}"]`, themeProperties(themes[name])),
    ),
    rule(':root,\n[data-mc-theme]', { ring: '0 0 0 1px var(--mc-line)' }),

    accentRules('light', (name) => `[data-mc-accent="${name}"]`),
    // Limited to screens, so that print keeps the light colours.
    atRule(
      '@media screen',
      accentRules(
        'dark',
        (name) => `[data-mc-accent="${name}"]:is([data-mc-theme="dim"], [data-mc-theme="dark"])`,
      ),
    ),
    atRule(
      '@media screen and (prefers-color-scheme: dark)',
      accentRules('dark', (name) => `:root[data-mc-accent="${name}"]:not([data-mc-theme])`),
    ),

    rule('[data-mc-radius="none"]', { 'radius-control': '0px', 'radius-card': '0px' }),
    rule('[data-mc-radius="round"]', { 'radius-control': '8px', 'radius-card': '12px' }),
    ...SCALES.map((scale) =>
      rule(`[data-mc-scale="${scale}"]`, { zoom: scale / 100 }, `zoom: ${scale / 100};`),
    ),
    rule('[data-mc-density="comfortable"]', { row: '40px', control: '38px', text: '.9375rem' }),
    atRule(
      '@media (pointer: coarse)',
      rule(':root', { row: '44px', control: '44px', text: '.9375rem' }),
    ),
    atRule('@media print', rule(':root,\n[data-mc-theme]', themeProperties(themes.light))),
  ].join('\n');
}

function themeProperties({ scheme, text, ...colors }) {
  const [strong, light] = scheme === 'dark' ? ['.6', '.45'] : ['.2', '.12'];
  return {
    // --mc-text is the font size.
    'text-1': text,
    ...colors,
    shadow: `0 12px 24px -8px rgb(4 16 22 / ${strong}), 0 2px 6px -2px rgb(4 16 22 / ${light})`,
    'color-scheme': scheme,
  };
}

function prefixKeys(prefix, values) {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [`${prefix}-${key}`, value]),
  );
}

function rule(selector, properties, extra) {
  const lines = Object.entries(properties).map(([name, value]) =>
    name === 'color-scheme' ? `${name}: ${value};` : `--mc-${name}: ${value};`,
  );
  if (extra) lines.push(extra);
  return `${selector} {\n${indent(lines.join('\n'))}\n}`;
}

function atRule(condition, content) {
  return `${condition} {\n${indent(content)}\n}`;
}

function indent(text) {
  return text.replace(/^(?=.)/gm, '  ');
}
