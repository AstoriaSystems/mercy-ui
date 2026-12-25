// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import test from 'node:test';

const stylesheet = await readFile('dist/mercy.css', 'utf8');

test('documentation and examples use existing classes', async () => {
  const pages = (await readdir('examples')).filter((file) => file.endsWith('.html'));
  const files = [
    'docs/components.md',
    'skill/mercy-ui/SKILL.md',
    ...pages.map((page) => `examples/${page}`),
  ];

  for (const file of files) {
    const content = await readFile(file, 'utf8');
    const classes = [...content.matchAll(/class="([^"]+)/g)].flatMap((match) =>
      match[1].split(/\s+/),
    );
    for (const name of new Set(classes.filter((item) => item.startsWith('mc-')))) {
      assert.match(stylesheet, new RegExp(`\\.${name}(?![\\w-])`), `${file}: ${name}`);
    }
  }
});

test('the skill stays within the limits of the assistants', async () => {
  const skill = await readFile('skill/mercy-ui/SKILL.md', 'utf8');
  const instructions = await readFile('dist/instructions.md', 'utf8');
  assert.match(skill, /^---\nname: mercy-ui\n/);
  assert.ok(skill.match(/^description: (.+)$/m)[1].length <= 200);
  assert.ok(instructions.length < 8000);
});

test('versions match', async () => {
  const { version } = JSON.parse(await readFile('package.json', 'utf8'));
  const tokens = JSON.parse(await readFile('tokens.json', 'utf8'));
  const changelog = await readFile('CHANGELOG.md', 'utf8');
  assert.equal(tokens.version, version);
  assert.ok(changelog.includes(`## ${version} `));
});
