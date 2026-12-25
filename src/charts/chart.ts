// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { clamp, createElement, matchKey } from '../utilities/dom.js';
import { getZoom } from '../utilities/position.js';
import { appendSvg, isNumber, seriesClass, setAttributes } from './svg.js';
import { formatTimeLabel } from './time-axis.js';
import type { Chart, ChartOptions, ChartView, DrawContext, ResolvedOptions } from './types.js';

const DEFAULT_HEIGHT = 200;
const TOOLTIP_DISTANCE = 12;
/** Longer data tables are built when they are opened. */
const LAZY_TABLE_ROWS = 100;

/** Common parts of all charts: title, legend, tooltip, keyboard support and data table. */
export function createChart<Options extends ChartOptions>(
  root: HTMLElement,
  initialOptions: Options,
  legendStyle: 'line' | 'box',
  draw: (context: DrawContext<Options>) => ChartView,
): Chart<Options> {
  let options = resolveOptions(initialOptions);
  let view: ChartView | undefined;
  let width = 0;
  let activeIndex = -1;

  const plot = createElement('div', { className: 'mc-chart__plot', role: 'group', tabIndex: 0 });
  const tooltip = createElement('div', {
    className: 'mc-chart__tip',
    role: 'status',
    hidden: true,
  });

  function formatValue(value: number | null | undefined): string {
    if (!isNumber(value)) return '–';
    if (options.format) return options.format(value);
    const text = value.toLocaleString(options.locale, { maximumFractionDigits: 2 });
    return options.unit ? `${text} ${options.unit}` : text;
  }

  const formatLabel = (index: number) => {
    const label = options.labels[index];
    return options.time ? formatTimeLabel(label, options.locale) : label;
  };

  function build(): void {
    root.classList.add('mc-chart');
    plot.setAttribute('aria-label', options.label ?? options.title ?? '');

    const head = createElement('div', { className: 'mc-chart__head' });
    if (options.title) {
      head.append(createElement('p', { className: 'mc-chart__title' }, options.title));
    }
    if (options.series.length > 1) head.append(createLegend());

    root.replaceChildren(...(head.hasChildNodes() ? [head] : []), plot, createDataTable());
    render();
  }

  function createLegend(): HTMLElement {
    const className = legendStyle === 'line' ? 'mc-legend mc-legend--line' : 'mc-legend';
    const items = options.series.map((series, index) =>
      createElement('li', { className: seriesClass(series, index) }, series.name),
    );
    return createElement('ul', { className }, ...items);
  }

  function createDataTable(): HTMLElement {
    const createHeader = (text: string, className = '') =>
      createElement('th', { scope: 'col', className }, text);
    const header = createElement(
      'tr',
      {},
      createHeader(options.categoryLabel ?? ''),
      ...options.series.map((series) => createHeader(series.name, 'mc-num')),
    );
    const body = createElement('tbody');
    const table = createElement(
      'table',
      { className: 'mc-table' },
      createElement('thead', {}, header),
      body,
    );

    const wrapper = createElement('div', { className: 'mc-tablewrap', tabIndex: 0 }, table);
    if (options.limits.length) {
      const limits = options.limits.map((limit) => `${limit.name}: ${formatValue(limit.value)}`);
      wrapper.append(createElement('p', { className: 'mc-muted' }, limits.join(', ')));
    }

    const details = createElement(
      'details',
      { className: 'mc-chart__data' },
      createElement('summary', {}, options.tableLabel ?? 'Show data'),
      wrapper,
    );
    const fillTable = () => body.append(...options.labels.map((_, index) => createRow(index)));
    if (options.labels.length > LAZY_TABLE_ROWS) {
      details.addEventListener('toggle', fillTable, { once: true });
    } else {
      fillTable();
    }
    return details;
  }

  function createRow(index: number): HTMLElement {
    const cells = options.series.map((series) =>
      createElement('td', { className: 'mc-num' }, formatValue(series.values[index])),
    );
    const label = createElement('td', { className: 'mc-main' }, formatLabel(index));
    return createElement('tr', {}, label, ...cells);
  }

  function render(): void {
    width = plot.clientWidth;
    if (!width) return;

    plot.replaceChildren(tooltip);
    const svg = appendSvg(plot, 'svg', { 'aria-hidden': 'true' });
    // The tooltip has to follow the drawing to appear above it.
    plot.append(tooltip);
    view = draw({ svg, width, options, formatValue });
    setAttributes(svg, { viewBox: `0 0 ${width} ${view.height}`, height: view.height });
    setActive(-1);
  }

  function setActive(index: number): void {
    if (!view || !options.labels.length) return;
    activeIndex = index;
    const isActive = index >= 0;
    plot.classList.toggle('mc-chart__plot--active', isActive);
    view.highlight(index);
    tooltip.hidden = !isActive;
    if (!isActive) return;

    const values = createElement('dl');
    options.series.forEach((series, position) => {
      values.append(
        createElement('dt', { className: seriesClass(series, position) }, series.name),
        createElement('dd', {}, formatValue(series.values[index])),
      );
    });
    for (const limit of options.limits) {
      values.append(
        createElement('dt', {}, limit.name),
        createElement('dd', {}, formatValue(limit.value)),
      );
    }
    const label = createElement('p', { className: 'mc-muted' }, formatLabel(index));
    tooltip.replaceChildren(label, values);
    placeTooltip(view.tooltipPosition(index));
  }

  function placeTooltip([x, y]: [number, number]): void {
    const tooltipWidth = tooltip.offsetWidth;
    const fitsRight = x + TOOLTIP_DISTANCE + tooltipWidth <= width;
    const left = fitsRight ? x + TOOLTIP_DISTANCE : x - TOOLTIP_DISTANCE - tooltipWidth;
    const limitedLeft = Math.max(0, Math.min(width - tooltipWidth, left));
    tooltip.style.transform = `translate(${limitedLeft}px, ${Math.max(0, y)}px)`;
  }

  plot.addEventListener('pointermove', (event) => {
    if (!view) return;
    const { left, top } = plot.getBoundingClientRect();
    const zoom = getZoom(plot);
    const index = view.findIndex((event.clientX - left) / zoom, (event.clientY - top) / zoom);
    if (index !== activeIndex) setActive(index);
  });
  plot.addEventListener('pointerleave', () => setActive(-1));
  plot.addEventListener('blur', () => setActive(-1));

  plot.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && activeIndex >= 0) {
      event.stopPropagation();
      setActive(-1);
      return;
    }
    const last = options.labels.length - 1;
    const page = Math.ceil(options.labels.length / 10);
    const previous = activeIndex < 0 ? last : activeIndex - 1;
    const next = matchKey(event, {
      ArrowRight: activeIndex + 1,
      ArrowDown: activeIndex + 1,
      ArrowLeft: previous,
      ArrowUp: previous,
      PageDown: activeIndex + page,
      PageUp: activeIndex - page,
      Home: 0,
      End: last,
    });
    if (next === undefined) return;
    event.preventDefault();
    setActive(clamp(next, 0, last));
  });

  const resizeObserver = new ResizeObserver(() => {
    if (Math.abs(plot.clientWidth - width) > 0.5) render();
  });

  build();
  resizeObserver.observe(plot);

  return {
    update(changes) {
      options = resolveOptions({ ...options, ...changes });
      build();
    },
    destroy() {
      resizeObserver.disconnect();
      root.replaceChildren();
    },
  };
}

function resolveOptions<Options extends ChartOptions>(options: Options): ResolvedOptions<Options> {
  return {
    ...options,
    height: options.height ?? DEFAULT_HEIGHT,
    limits: options.limits ?? [],
  };
}
