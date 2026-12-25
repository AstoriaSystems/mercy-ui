// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import assert from 'node:assert/strict';
import test from 'node:test';
import { downsample, ticks, timeTicks } from '../../dist/mercy-charts.js';

const dates = (count) =>
  Array.from({ length: count }, (_, index) =>
    new Date(Date.UTC(2026, 0, 1 + index)).toISOString().slice(0, 10),
  );
const times = (count, minutes) =>
  Array.from({ length: count }, (_, index) =>
    new Date(Date.UTC(2027, 0, 14, 0, index * minutes)).toISOString().slice(0, 16),
  );
const atMost = (count) => (indices) => indices.length <= count;

test('ticks are round', () => {
  assert.deepEqual(ticks(0, 141), [0, 50, 100, 150]);
  assert.deepEqual(ticks(-3, 7), [-5, -2.5, 0, 2.5, 5, 7.5]);
});

test('ticks cover the values', () => {
  const ranges = [
    [0, 1],
    [0.12, 0.19],
    [5, 5],
    [-40, -3],
    [0, 98765],
  ];
  for (const [min, max] of ranges) {
    const result = ticks(min, max);
    assert.ok(result[0] <= min && result.at(-1) >= max, `${min} to ${max}: ${result}`);
    assert.ok(result.length <= 7);
  }
});

test('a year of days is labelled by month', () => {
  const result = timeTicks(dates(365), 'en-GB', atMost(12));
  assert.equal(result.length, 12);
  assert.deepEqual(result.slice(0, 3), [
    [0, '2026'],
    [31, 'Feb'],
    [59, 'Mar'],
  ]);
});

test('a day is labelled at full hours', () => {
  const result = timeTicks(times(144, 10), 'en-GB', atMost(4));
  assert.deepEqual(
    result.map(([, text]) => text),
    ['00:00', '06:00', '12:00', '18:00'],
  );
});

test('the time axis accepts empty data', () => {
  assert.deepEqual(
    timeTicks([], 'en-GB', () => true),
    [],
  );
});

test('downsampling keeps first, last, lowest and highest value', () => {
  const values = Array.from({ length: 20_000 }, (_, index) => Math.sin(index / 300));
  values[7777] = 9;
  values[12_345] = -9;
  const indices = values.map((_, index) => index);
  const result = downsample(indices, values, (index) => index / 40);

  assert.ok(result.length <= 2000);
  for (const index of [0, 7777, 12_345, 19_999]) assert.ok(result.includes(index), `${index}`);
  assert.deepEqual(
    result,
    [...new Set(result)].sort((a, b) => a - b),
  );
});
