// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

// Builds dist/ and the generated files in docs/ and skill/.
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { createReference, createSkillInstructions } from './documentation.mjs';
import { readExamples } from './examples.mjs';
import { createStylesheet } from './stylesheet.mjs';

const SKILL = 'skill/mercy-ui';
const tokens = JSON.parse(await readFile('tokens.json', 'utf8'));
const banner = `/*! Mercy UI ${tokens.version} | Copyright (c) 2021-2026 Astoria Systems GmbH | MIT License */`;

await mkdir('dist', { recursive: true });
await mkdir(`${SKILL}/assets`, { recursive: true });

await build({
  entryPoints: { mercy: 'src/index.ts', 'mercy-charts': 'src/charts/index.ts' },
  outdir: 'dist',
  bundle: true,
  format: 'esm',
  target: ['chrome117', 'firefox126', 'safari17'],
  charset: 'utf8',
  banner: { js: banner },
  logLevel: 'warning',
});
await writeFile('dist/mercy.css', `${banner}\n${await createStylesheet(tokens)}`);
await copyFile('tokens.json', 'dist/tokens.json');

const { examples, groups } = await readExamples();
await writeFile('dist/examples.json', JSON.stringify(examples, null, 1));

const reference = createReference(examples, groups);
await writeFile('docs/components.md', reference);
await writeFile(`${SKILL}/references/components.md`, reference);
await writeFile(
  'dist/instructions.md',
  createSkillInstructions(await readFile(`${SKILL}/SKILL.md`, 'utf8')),
);

for (const file of ['mercy.css', 'mercy.js', 'mercy-charts.js', 'tokens.json']) {
  await copyFile(`dist/${file}`, `${SKILL}/assets/${file}`);
}
await copyFile('LICENSE', `${SKILL}/LICENSE`);
