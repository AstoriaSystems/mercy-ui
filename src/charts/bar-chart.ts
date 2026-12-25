// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { drawAxes } from './axes.js';
import { createChart } from './chart.js';
import { appendSvg, appendText, isNumber, measureText, seriesClass } from './svg.js';
import type { BarChartOptions, Chart, ChartView, DrawContext } from './types.js';

const CORNER_RADIUS = 4;
const MAX_COLUMN_WIDTH = 24;
const COLUMN_GAP = 2;
/** Share of the space per category that is filled with columns. */
const FILLED_SHARE = 0.75;
/** Below this width per category the gaps shrink, so that columns never overlap. */
const NARROW_CATEGORY = 16;
const MAX_VALUE_LABELS = 12;

const ROW_HEIGHT = 30;
const BAR_HEIGHT = 20;

/** Columns, grouped or `stacked`, or `horizontal` bars. */
export function barChart(root: HTMLElement, options: BarChartOptions): Chart<BarChartOptions> {
  return createChart(root, options, 'box', (context) =>
    context.options.horizontal ? drawBars(context) : drawColumns(context),
  );
}

function drawColumns(context: DrawContext<BarChartOptions>): ChartView {
  const { svg, options } = context;
  const { series, labels, stacked } = options;
  const axisValues = stacked ? getStackSums(options) : series.flatMap(({ values }) => values);
  const axes = drawAxes(context, axisValues, true);

  const categoryWidth = (axes.right - axes.left) / Math.max(1, labels.length);
  const getCentre = (index: number) => axes.left + categoryWidth * (index + 0.5);
  axes.drawLabels(getCentre);

  const columnCount = stacked ? 1 : series.length;
  const gap =
    categoryWidth < NARROW_CATEGORY ? Math.min(COLUMN_GAP, categoryWidth * 0.08) : COLUMN_GAP;
  const availableWidth = categoryWidth * FILLED_SHARE - gap * (columnCount - 1);
  const columnWidth = Math.max(0.5, Math.min(MAX_COLUMN_WIDTH, availableWidth / columnCount));
  const groupWidth = columnCount * columnWidth + gap * (columnCount - 1);

  function drawCategory(category: number): SVGPathElement[] {
    let positiveSum = 0;
    let negativeSum = 0;
    const visible = series.flatMap((item, position) => {
      const value = item.values[category];
      return isNumber(value) && value !== 0 ? [{ item, position, value }] : [];
    });

    return visible.map(({ item, position, value }, order) => {
      const isPositive = value > 0;
      const start = !stacked ? 0 : isPositive ? positiveSum : negativeSum;
      if (isPositive) positiveSum += value;
      else negativeSum += value;

      const startY = axes.getY(start);
      const endY = axes.getY(start + value);
      const stackGap = start !== 0 ? COLUMN_GAP : 0;
      const isOutermost =
        !stacked || !visible.slice(order + 1).some((other) => other.value > 0 === isPositive);
      const offset = stacked ? 0 : position * (columnWidth + gap);

      const group = appendSvg(svg, 'g', { class: seriesClass(item, position) });
      return appendSvg(group, 'path', {
        class: 'mc-chart__bar',
        d: barPath({
          x: getCentre(category) - groupWidth / 2 + offset,
          y: isPositive ? endY : startY + stackGap,
          width: columnWidth,
          height: Math.max(1, Math.abs(startY - endY) - stackGap),
          direction: isPositive ? 'up' : 'down',
          rounded: isOutermost,
        }),
      });
    });
  }

  function drawValues(): void {
    const { values } = series[0];
    const texts = values.map((value) =>
      isNumber(value) ? value.toLocaleString(options.locale, { maximumFractionDigits: 1 }) : '',
    );
    if (measureText(svg, texts) + 6 >= categoryWidth) return;
    values.forEach((value, index) => {
      if (!isNumber(value)) return;
      const y = axes.getY(value) + (value < 0 ? 14 : -5);
      appendText(svg, texts[index], {
        class: 'mc-chart__value',
        x: getCentre(index),
        y,
        'text-anchor': 'middle',
      });
    });
  }

  const categories = labels.map((_, index) => drawCategory(index));
  if (series.length === 1 && !options.limits.length && labels.length <= MAX_VALUE_LABELS) {
    drawValues();
  }
  axes.drawLimits();

  return {
    height: options.height,
    findIndex(x) {
      if (x < axes.left || x > axes.right) return -1;
      return Math.min(labels.length - 1, Math.floor((x - axes.left) / categoryWidth));
    },
    tooltipPosition: (index) => [getCentre(index) + groupWidth / 2 - 6, axes.top],
    highlight(index) {
      categories.forEach((bars, category) => {
        for (const bar of bars) bar.classList.toggle('mc-active', category === index);
      });
    },
  };
}

/** Sums of the positive and of the negative values per category. */
function getStackSums({ labels, series }: BarChartOptions): number[] {
  return labels.flatMap((_, index) => {
    const values = series.map((item) => item.values[index]).filter(isNumber);
    const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);
    return [sum(values.filter((value) => value > 0)), sum(values.filter((value) => value < 0))];
  });
}

function drawBars({ svg, width, options, formatValue }: DrawContext<BarChartOptions>): ChartView {
  const { labels, series } = options;
  const [{ values }] = series;
  const texts = labels.map((_, index) => formatValue(values[index]));

  const left = Math.min(measureText(svg, labels), width * 0.4) + 10;
  const right = width - measureText(svg, texts) - 10;
  const highest = Math.max(0, ...values.filter(isNumber)) || 1;

  const bars = labels.map((label, index) => {
    const top = index * ROW_HEIGHT + (ROW_HEIGHT - BAR_HEIGHT) / 2;
    const textY = top + 14;
    shorten(appendText(svg, label, { x: 0, y: textY }), left - 8);

    const barWidth = (Math.max(0, values[index] ?? 0) / highest) * (right - left);
    appendText(svg, texts[index], { class: 'mc-chart__value', x: left + barWidth + 6, y: textY });
    if (!barWidth) return null;

    const group = appendSvg(svg, 'g', { class: seriesClass(series[0], 0) });
    return appendSvg(group, 'path', {
      class: 'mc-chart__bar',
      d: barPath({
        x: left,
        y: top,
        width: Math.max(2, barWidth),
        height: BAR_HEIGHT,
        direction: 'right',
      }),
    });
  });

  const height = labels.length * ROW_HEIGHT;
  appendSvg(svg, 'line', { class: 'mc-chart__axis', x1: left, x2: left, y1: 0, y2: height });

  return {
    height,
    findIndex: (_, y) => (y < 0 || y >= height ? -1 : Math.floor(y / ROW_HEIGHT)),
    tooltipPosition: (index) => [left + 40, Math.min((index + 1) * ROW_HEIGHT, height - 20)],
    highlight(index) {
      bars.forEach((bar, position) => bar?.classList.toggle('mc-active', position === index));
    },
  };
}

/** Cuts a text with an ellipsis until it fits. */
function shorten(element: SVGTextElement, maxWidth: number): void {
  let text = element.textContent ?? '';
  while (text.length > 1 && element.getComputedTextLength() > maxWidth) {
    text = text.slice(0, -1);
    element.textContent = `${text}…`;
  }
}

interface Bar {
  x: number;
  y: number;
  width: number;
  height: number;
  direction: 'up' | 'down' | 'right';
  rounded?: boolean;
}

/** Bar with rounded corners at its end and square corners at the axis. */
function barPath({ x, y, width, height, direction, rounded = true }: Bar): string {
  const isHorizontal = direction === 'right';
  const maxRadius = isHorizontal ? Math.min(width, height / 2) : Math.min(width / 2, height);
  const r = rounded ? Math.min(CORNER_RADIUS, maxRadius) : 0;
  const corner = (dx: number, dy: number) => `a${r} ${r} 0 0 1 ${dx} ${dy}`;

  switch (direction) {
    case 'right':
      return `M${x} ${y}h${width - r}${corner(r, r)}v${height - 2 * r}${corner(-r, r)}h${r - width}z`;
    case 'down':
      return `M${x} ${y}h${width}v${height - r}${corner(-r, r)}h${2 * r - width}${corner(-r, -r)}z`;
    case 'up':
      return `M${x} ${y + height}v${r - height}${corner(r, -r)}h${width - 2 * r}${corner(r, r)}v${height - r}z`;
  }
}
