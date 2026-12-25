// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';

const HEADER =
  /^(#!.*\n)?(\/\*\n)?(\/\/|#| \*) Copyright \(c\) 2021-\d{4} Astoria Systems GmbH\.\n\3 Authors: .+\n\3 Licensed under the MIT License\.\n/;
const SOURCE_FILE = /\.(ts|js|mjs|css|sh)$/;
/** Shown to readers as code samples. */
const EXAMPLES = join('src', 'examples');

test('source files start with the copyright header', async () => {
  for (const directory of ['src', 'scripts', 'tests']) {
    for (const file of await readdir(directory, { recursive: true })) {
      const path = join(directory, file);
      if (!SOURCE_FILE.test(path) || path.startsWith(EXAMPLES)) continue;
      assert.match(await readFile(path, 'utf8'), HEADER, path);
    }
  }
});
