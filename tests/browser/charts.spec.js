// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { expect, test } from './fixtures.js';

test('time axis shows months, the tooltip the full date', async ({ openExample, page }) => {
  await openExample('area');
  await expect(page.locator('svg text', { hasText: /^Feb$/ })).toBeVisible();

  await page.getByRole('group', { name: 'Requests per day' }).focus();
  await page.keyboard.press('Home');
  await expect(page.getByRole('status')).toContainText('2026');
  await page.keyboard.press('Escape');
  await expect(page.locator('.mc-chart__tip')).toBeHidden();
});

test('long data tables are built when opened', async ({ openExample, page }) => {
  await openExample('area');
  await expect(page.locator('tbody tr')).toHaveCount(0);
  await page.getByText('Show data').click();
  await expect(page.locator('tbody tr')).toHaveCount(365);
});

test('missing values interrupt the line', async ({ openExample, page }) => {
  await openExample('line');
  await expect(page.locator('.mc-s1 .mc-chart__line')).toHaveCount(1);
  await expect(page.locator('.mc-s2 .mc-chart__line')).toHaveCount(2);
});

for (const scale of [100, 130]) {
  test(`finds the value below the pointer at ${scale} %`, async ({ openExample, page }) => {
    await openExample('bars');
    await page.evaluate((value) => {
      if (value > 100) document.body.dataset.mcScale = String(value);
    }, scale);
    await page.locator('.mc-chart__bar').nth(2).hover();
    await expect(page.getByRole('status')).toContainText('Office chair');
  });
}

test('update keeps the other options', async ({ page }) => {
  await page.goto('/tests/browser/page.html');
  const titles = await page.evaluate(async () => {
    const { barChart } = await import('/dist/mercy-charts.js');
    const figure = document.body.appendChild(document.createElement('figure'));
    const series = [{ name: 'Orders', values: [3, -2] }];
    const chart = barChart(figure, { title: 'First', labels: ['A', 'B'], series });
    chart.update({ stacked: true });
    const before = figure.querySelector('.mc-chart__title').textContent;
    const bars = figure.querySelectorAll('.mc-chart__bar').length;
    chart.destroy();
    return [before, bars, figure.childElementCount];
  });
  expect(titles).toEqual(['First', 2, 0]);
});
