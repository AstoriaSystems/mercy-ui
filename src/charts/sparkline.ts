// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { appendSvg, isNumber } from './svg.js';

const WIDTH = 100;
const HEIGHT = 28;
const PADDING = 3;

/** Small line without axes for tiles and tables. Show the current value next to it as text. */
export function sparkline(root: HTMLElement, values: (number | null)[]): void {
  const numbers = values.filter(isNumber);
  const lowest = Math.min(...numbers);
  const range = Math.max(...numbers) - lowest || 1;
  const lastIndex = Math.max(1, values.length - 1);

  let isLineStart = true;
  let path = '';
  values.forEach((value, index) => {
    if (!isNumber(value)) {
      isLineStart = true;
      return;
    }
    const x = (index / lastIndex) * WIDTH;
    const y = HEIGHT - PADDING - ((value - lowest) / range) * (HEIGHT - 2 * PADDING);
    path += `${isLineStart ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`;
    isLineStart = false;
  });

  root.replaceChildren();
  const svg = appendSvg(root, 'svg', {
    class: 'mc-spark',
    viewBox: `0 0 ${WIDTH} ${HEIGHT}`,
    preserveAspectRatio: 'none',
    'aria-hidden': 'true',
  });
  appendSvg(svg, 'path', { d: path });
}
