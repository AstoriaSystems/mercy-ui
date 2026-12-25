// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

const ROUND_STEPS = [1, 2, 2.5, 5, 10];

/** Round axis values that cover the range from `min` to `max`. */
export function ticks(min: number, max: number, count = 4): number[] {
  if (min === max) return ticks(min - 1, max + 1, count);

  const idealStep = (max - min) / count;
  const power = 10 ** Math.floor(Math.log10(idealStep));
  // The tolerances absorb rounding errors of floating point numbers.
  const factor = ROUND_STEPS.find((step) => step * power >= idealStep * 0.999) ?? 10;
  const step = factor * power;
  const first = Math.floor(min / step + 1e-9);
  const last = Math.ceil(max / step - 1e-9);

  return Array.from({ length: last - first + 1 }, (_, index) =>
    Number(((first + index) * step).toPrecision(12)),
  );
}
