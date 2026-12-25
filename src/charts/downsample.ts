// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

/**
 * Reduces the points of a line to those that are visible.
 *
 * Keeps the first, lowest, highest and last value per horizontal pixel, so that peaks
 * stay visible with any number of values.
 *
 * @param indices Ascending indices of the points to draw.
 * @param getX Horizontal position of a point in pixels.
 */
export function downsample(
  indices: number[],
  values: number[],
  getX: (index: number) => number,
): number[] {
  const result: number[] = [];
  let start = 0;

  while (start < indices.length) {
    const pixel = Math.floor(getX(indices[start]));
    let lowest = indices[start];
    let highest = indices[start];
    let end = start;

    while (end < indices.length && Math.floor(getX(indices[end])) === pixel) {
      const index = indices[end];
      if (values[index] < values[lowest]) lowest = index;
      if (values[index] > values[highest]) highest = index;
      end += 1;
    }

    const visible = new Set([indices[start], lowest, highest, indices[end - 1]]);
    result.push(...[...visible].sort((a, b) => a - b));
    start = end;
  }
  return result;
}
