// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { readFileSync } from 'node:fs';
import { test as base } from '@playwright/test';

export { expect } from '@playwright/test';

/** The examples of the documentation, so that the tests also check what readers copy. */
export const examples = JSON.parse(readFileSync('dist/examples.json', 'utf8'));

export const test = base.extend({
  /** Opens an example of the documentation and fails on script errors. */
  openExample: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error));

    await use(async (id) => {
      const { html, js = '' } = examples.find((example) => example.id === id);
      await page.goto('/tests/browser/page.html');
      await page.evaluate(
        async ([markup, code]) => {
          document.body.innerHTML = `${markup}<div class="mc-toasts"></div>`;
          const source = code.replaceAll("'./", `'${location.origin}/dist/`);
          await import(URL.createObjectURL(new Blob([source], { type: 'text/javascript' })));
        },
        [html, js],
      );
    });

    if (errors.length) throw errors[0];
  },
});
