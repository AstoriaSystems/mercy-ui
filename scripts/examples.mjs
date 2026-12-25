// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';

const DIRECTORY = 'src/examples';

/** Examples with markup and script, in the order of src/examples/index.json. */
export async function readExamples() {
  const { groups, examples } = JSON.parse(await readFile(`${DIRECTORY}/index.json`, 'utf8'));
  return {
    groups,
    examples: await Promise.all(
      examples.map(async (example) => {
        const path = `${DIRECTORY}/${example.group}/${example.id}`;
        const html = (await readFile(`${path}.html`, 'utf8')).trimEnd();
        if (!existsSync(`${path}.js`)) return { ...example, html };
        return { ...example, js: (await readFile(`${path}.js`, 'utf8')).trimEnd(), html };
      }),
    ),
  };
}
