// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { expect, test } from './fixtures.js';

test.beforeEach(({ openExample }) => openExample('period'));

const openCalendar = async (page) => {
  await page.getByRole('button', { name: 'From: Choose date' }).click();
  const calendar = page.getByRole('dialog', { name: 'From: Choose date' });
  await expect(calendar.locator('[data-date][tabindex="0"]')).toBeFocused();
  return calendar;
};

test('opens at the current value and selects a day', async ({ page }) => {
  const calendar = await openCalendar(page);
  await expect(calendar.locator('[data-date="2027-01-04"]')).toBeFocused();
  await calendar.locator('[data-date="2027-01-20"]').click();
  await expect(page.getByLabel('From', { exact: true })).toHaveValue('2027-01-20');
  await expect(calendar).toBeHidden();
  await expect(page.getByRole('button', { name: 'From: Choose date' })).toBeFocused();
});

test('can be used with the keyboard', async ({ page }) => {
  await openCalendar(page);
  for (const key of ['PageDown', 'ArrowRight', 'ArrowDown', 'Enter']) {
    await page.keyboard.press(key);
  }
  await expect(page.getByLabel('From', { exact: true })).toHaveValue('2027-02-12');
});

test('the title leads to the months of the year', async ({ page }) => {
  const calendar = await openCalendar(page);
  await calendar.getByRole('button', { name: 'January 2027' }).click();
  await calendar.getByRole('button', { name: 'Next year' }).click();
  await calendar.getByRole('button', { name: 'June 2028' }).click();
  await expect(calendar.getByRole('button', { name: 'June 2028' })).toBeVisible();
  await expect(calendar.locator('[data-date="2028-06-04"]')).toBeFocused();
});

test('respects min and max', async ({ page }) => {
  await page.getByLabel('From', { exact: true }).evaluate((input) => {
    input.min = '2027-01-03';
    input.max = '2027-02-10';
  });
  const calendar = await openCalendar(page);
  await expect(calendar.locator('[data-date="2027-01-02"]')).toBeDisabled();
  await page.keyboard.press('PageDown');
  await page.keyboard.press('PageDown');
  await expect(calendar.locator('[data-date="2027-02-10"]')).toBeFocused();
});

test('clears the value and reports the change', async ({ page }) => {
  const input = page.getByLabel('From', { exact: true });
  const changed = input.evaluate(
    (element) => new Promise((resolve) => element.addEventListener('change', () => resolve(true))),
  );
  const calendar = await openCalendar(page);
  await calendar.getByRole('button', { name: 'Clear' }).click();
  await expect(input).toHaveValue('');
  expect(await changed).toBe(true);
});

for (const scale of [100, 130]) {
  test(`is aligned with the field at ${scale} %`, async ({ page }) => {
    await page.evaluate((value) => {
      if (value > 100) document.body.dataset.mcScale = String(value);
    }, scale);
    const calendar = await openCalendar(page);
    const field = await page.locator('.mc-date').first().boundingBox();
    // The panel is positioned in the next frame.
    await expect
      .poll(async () => Math.abs((await calendar.boundingBox()).x - Math.max(8, field.x)))
      .toBeLessThan(2);
    const { y } = await calendar.boundingBox();
    expect(Math.abs(y - (field.y + field.height + 4))).toBeLessThan(2);
  });
}
