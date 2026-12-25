// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { examples, expect, test } from './fixtures.js';

for (const { id, name } of examples) {
  test(`example "${name}" runs without errors`, async ({ openExample, page }) => {
    await openExample(id);
    await expect(page.locator('body > *').first()).toBeAttached();
  });
}

test.describe('combobox', () => {
  test('filters while typing and selects with Enter', async ({ openExample, page }) => {
    await openExample('combobox');
    const input = page.getByRole('combobox');
    await input.click();
    await input.fill('berl');
    await expect(page.getByRole('option')).toHaveCount(1);
    await input.press('Enter');
    await expect(input).toHaveValue('Berlin');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  test('Escape restores the previous value', async ({ openExample, page }) => {
    await openExample('combobox');
    const input = page.getByRole('combobox');
    const before = await input.inputValue();
    await input.click();
    await input.fill('xyz');
    await input.press('Escape');
    await expect(input).toHaveValue(before);
  });
});

test('selectable table moves with the arrow keys', async ({ openExample, page }) => {
  await openExample('table');
  const rows = page.locator('tbody tr');
  await rows.first().focus();
  await page.keyboard.press('ArrowDown');
  await expect(rows.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(rows.nth(1)).toBeFocused();
  await page.keyboard.press('End');
  await expect(rows.last()).toBeFocused();
});

test('menu opens with the keyboard and returns the focus', async ({ openExample, page }) => {
  await openExample('menu');
  const button = page.locator('[aria-haspopup]').first();
  await button.press('ArrowDown');
  await expect(page.getByRole('menuitem').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
});

test.describe('kanban', () => {
  test('moves cards with the keyboard', async ({ openExample, page }) => {
    await openExample('kanban');
    await page.locator('#card-1').focus();
    for (const key of ['Space', 'ArrowRight', 'Space']) await page.keyboard.press(key);
    await expect(page.locator('#list-doing #card-1')).toBeFocused();
  });

  test('Escape puts a lifted card back', async ({ openExample, page }) => {
    await openExample('kanban');
    await page.locator('#card-1').focus();
    for (const key of ['Space', 'ArrowRight', 'Escape']) await page.keyboard.press(key);
    await expect(page.locator('#list-doing #card-1')).toHaveCount(0);
  });

  test('moves cards with the mouse', async ({ openExample, page }) => {
    await openExample('kanban');
    await page.locator('#card-1').dragTo(page.locator('#list-doing'));
    await expect(page.locator('#list-doing #card-1')).toBeVisible();
  });
});
