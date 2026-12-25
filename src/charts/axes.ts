// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { appendSvg, appendText, isNumber, measureText } from './svg.js';
import { ticks } from './ticks.js';
import { timeTicks } from './time-axis.js';
import type { ChartOptions, DrawContext } from './types.js';

const LABEL_GAP = 8;
const BOTTOM_SPACE = 22;
const TOP_SPACE = 8;
/** Room above the plot for the unit or the name of a limit. */
const TOP_SPACE_WITH_TEXT = 18;
const RIGHT_SPACE = 6;
const COMPACT_NUMBERS_FROM = 10_000;
/** Narrowest time label in pixels. Rules out units before their texts are formatted. */
const MIN_TIME_LABEL_WIDTH = 24;

export interface Axes {
  left: number;
  right: number;
  top: number;
  bottom: number;
  getY(value: number): number;
  drawLabels(getX: (index: number) => number): void;
  /** Drawn last, so that limits stay visible above bars. */
  drawLimits(): void;
}

/** Value axis with grid, limits and category labels of an upright chart. */
export function drawAxes(
  { svg, width, options, formatValue }: DrawContext<ChartOptions>,
  values: (number | null)[],
  includeZero = false,
): Axes {
  const { limits, locale, unit, height, labels } = options;
  const axisValues = getAxisValues(
    values,
    limits.map((limit) => limit.value),
    includeZero,
  );
  const lowest = axisValues[0];
  const highest = axisValues[axisValues.length - 1];

  const numberFormat: Intl.NumberFormatOptions =
    Math.abs(highest) >= COMPACT_NUMBERS_FROM ? { notation: 'compact' } : {};
  const axisLabels = axisValues.map((value) => value.toLocaleString(locale, numberFormat));

  const left = measureText(svg, axisLabels) + LABEL_GAP;
  const right = width - RIGHT_SPACE;
  const top = unit || limits.length ? TOP_SPACE_WITH_TEXT : TOP_SPACE;
  const bottom = height - BOTTOM_SPACE;
  const getY = (value: number) => bottom - ((value - lowest) / (highest - lowest)) * (bottom - top);

  for (const { zone, value } of limits) {
    if (!zone) continue;
    const [zoneTop, zoneBottom] = zone === 'above' ? [top, getY(value)] : [getY(value), bottom];
    appendSvg(svg, 'rect', {
      class: 'mc-chart__zone',
      x: left,
      y: zoneTop,
      width: right - left,
      height: Math.max(0, zoneBottom - zoneTop),
    });
  }

  axisValues.forEach((value, index) => {
    const y = getY(value);
    const isBaseline = value === 0 || (index === 0 && lowest > 0);
    appendSvg(svg, 'line', {
      class: isBaseline ? 'mc-chart__axis' : 'mc-chart__grid',
      x1: left,
      x2: right,
      y1: y,
      y2: y,
    });
    appendText(svg, axisLabels[index], { x: left - LABEL_GAP, y: y + 4, 'text-anchor': 'end' });
  });
  if (unit) appendText(svg, unit, { x: 0, y: 8 });

  function drawLabels(getX: (index: number) => number): void {
    const plotWidth = right - left;
    const spacing = Math.abs(getX(1) - getX(0)) || plotWidth;

    const drawLabel = (index: number, text: string) => {
      const x = Math.min(width - measureText(svg, [text]) / 2, Math.max(left, getX(index)));
      appendText(svg, text, { x, y: height - 5, 'text-anchor': 'middle' });
    };

    if (options.time) {
      const fits = (indices: number[], getTexts: () => string[]) => {
        if (indices.length * MIN_TIME_LABEL_WIDTH >= plotWidth) return false;
        const distances = indices.slice(1).map((index, position) => index - indices[position]);
        return Math.min(...distances) * spacing >= measureLongest(svg, getTexts()) + 12;
      };
      for (const [index, text] of timeTicks(labels, locale, fits)) drawLabel(index, text);
      return;
    }

    const interval = Math.ceil((measureLongest(svg, labels) + 10) / spacing);
    labels.forEach((text, index) => {
      if (index % interval === 0) drawLabel(index, text);
    });
  }

  function drawLimits(): void {
    for (const { name, value } of limits) {
      const y = getY(value);
      appendSvg(svg, 'line', { class: 'mc-chart__limit', x1: left, x2: right, y1: y, y2: y });
      const text = `${name} ${formatValue(value)}`;
      appendText(svg, text, { x: right, y: y - 5, 'text-anchor': 'end' });
    }
  }

  return { left, right, top, bottom, getY, drawLabels, drawLimits };
}

function getAxisValues(
  values: (number | null)[],
  limits: number[],
  includeZero: boolean,
): number[] {
  const all = [...values.filter(isNumber), ...limits];
  if (includeZero || !all.length) all.push(0);
  // reduce instead of Math.min(...all), which fails with very long arrays.
  const min = all.reduce((a, b) => Math.min(a, b));
  const max = all.reduce((a, b) => Math.max(a, b));
  return ticks(min, max);
}

/** Measuring is slow, so only the texts with the most characters are compared. */
function measureLongest(svg: SVGSVGElement, texts: string[]): number {
  const longest = [...texts].sort((a, b) => b.length - a.length).slice(0, 8);
  return measureText(svg, longest);
}
