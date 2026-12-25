// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { clamp } from '../utilities/dom.js';
import { drawAxes } from './axes.js';
import type { Axes } from './axes.js';
import { createChart } from './chart.js';
import { downsample } from './downsample.js';
import { appendSvg, isNumber, seriesClass, setAttributes } from './svg.js';
import type { Chart, ChartView, DrawContext, LineChartOptions, Series } from './types.js';

const PADDING = 6;
const DOT_RADIUS = 5;
/** Lines with more points are drawn thinner. */
const DENSE_FROM = 100;

/** Line chart, or area chart with `area: true`. */
export function lineChart(root: HTMLElement, options: LineChartOptions): Chart<LineChartOptions> {
  return createChart(root, options, 'line', drawLineChart);
}

function drawLineChart(context: DrawContext<LineChartOptions>): ChartView {
  const { svg, options } = context;
  const { series, labels } = options;
  const allValues = series.flatMap(({ values }) => values);
  const axes = drawAxes(context, allValues, options.zero ?? options.area);

  const last = labels.length - 1;
  const firstX = axes.left + PADDING;
  const plotWidth = axes.right - axes.left - 2 * PADDING;
  const getX = (index: number) =>
    last < 1 ? (axes.left + axes.right) / 2 : firstX + (index / last) * plotWidth;

  axes.drawLabels(getX);
  axes.drawLimits();
  series.forEach((item, index) => {
    const group = appendSvg(svg, 'g', { class: seriesClass(item, index) });
    drawSeries(group, item, axes, getX, options.area);
  });

  const marker = appendSvg(svg, 'g', { visibility: 'hidden' });
  const crosshair = appendSvg(marker, 'line', {
    class: 'mc-chart__cross',
    y1: axes.top,
    y2: axes.bottom,
  });
  const dots = series.map((item, index) =>
    drawDot(appendSvg(marker, 'g', { class: seriesClass(item, index) }), 0, 0),
  );

  return {
    height: options.height,
    findIndex(x) {
      if (x < axes.left - 2 * PADDING) return -1;
      return clamp(Math.round(((x - firstX) / plotWidth) * last), 0, last);
    },
    tooltipPosition: (index) => [getX(index), axes.top],
    highlight(index) {
      marker.setAttribute('visibility', index < 0 ? 'hidden' : 'visible');
      if (index < 0) return;
      const x = getX(index);
      setAttributes(crosshair, { x1: x, x2: x });
      series.forEach(({ values }, position) => {
        const value = values[index];
        const dot = dots[position];
        dot.setAttribute('display', isNumber(value) ? 'inline' : 'none');
        if (isNumber(value)) setAttributes(dot, { cx: x, cy: axes.getY(value) });
      });
    },
  };
}

function drawSeries(
  group: SVGGElement,
  { values }: Series,
  axes: Axes,
  getX: (index: number) => number,
  area = false,
): void {
  const segments = findSegments(values);
  // Segments contain only indices with a number.
  const numbers = values as number[];
  const zeroY = clamp(axes.getY(0), axes.top, axes.bottom);
  const lineClass =
    values.length > DENSE_FROM ? 'mc-chart__line mc-chart__line--dense' : 'mc-chart__line';

  for (const segment of segments) {
    const isDenserThanPixels = segment.length > axes.right - axes.left;
    const indices = isDenserThanPixels ? downsample(segment, numbers, getX) : segment;
    const points = indices.map(
      (index) => `${getX(index).toFixed(1)} ${axes.getY(numbers[index]).toFixed(1)}`,
    );
    const line = `M${points.join('L')}`;
    const startX = getX(segment[0]);
    const endX = getX(segment[segment.length - 1]);

    if (area) {
      const path = `${line}L${endX} ${zeroY}L${startX} ${zeroY}Z`;
      appendSvg(group, 'path', { class: 'mc-chart__area', d: path });
    }
    appendSvg(group, 'path', { class: lineClass, d: line });
    // A single value between two gaps has no line.
    if (segment.length === 1) drawDot(group, startX, axes.getY(numbers[segment[0]]), 4);
  }

  const lastIndex = segments.at(-1)?.at(-1);
  if (lastIndex !== undefined) {
    drawDot(group, getX(lastIndex), axes.getY(numbers[lastIndex]));
  }
}

/** Splits the indices at missing values. */
function findSegments(values: (number | null)[]): number[][] {
  const segments: number[][] = [];
  values.forEach((value, index) => {
    if (!isNumber(value)) return;
    const continuesLine = index > 0 && isNumber(values[index - 1]);
    if (continuesLine) segments[segments.length - 1].push(index);
    else segments.push([index]);
  });
  return segments;
}

function drawDot(parent: Element, x: number, y: number, radius = DOT_RADIUS): SVGCircleElement {
  return appendSvg(parent, 'circle', { class: 'mc-chart__dot', r: radius, cx: x, cy: y });
}
