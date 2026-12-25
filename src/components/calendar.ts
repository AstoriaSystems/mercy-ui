// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import {
  addDays,
  addMonths,
  daysInMonth,
  daysSinceWeekStart,
  parseIsoDate,
  toIsoDate,
} from '../utilities/dates.js';
import type { IsoDate } from '../utilities/dates.js';
import { closestTarget, createElement, isRightToLeft, matchKey, query } from '../utilities/dom.js';
import { calendarLabels } from './calendar-labels.js';
import type { CalendarLabels } from './calendar-labels.js';

interface BaseOptions {
  min?: IsoDate;
  max?: IsoDate;
  locale?: string;
  /** 0 for Sunday, 1 for Monday. */
  weekStart?: number;
  /** Adds a "Today" button. */
  footer?: boolean;
  /** Adds a "Clear" button. */
  clearable?: boolean;
  labels?: Partial<CalendarLabels>;
}

export interface DayCalendarOptions extends BaseOptions {
  range?: false;
  value?: IsoDate;
  /** Receives the chosen day, or an empty string after "Clear". */
  onChange?: (value: IsoDate) => void;
}

export interface RangeCalendarOptions extends BaseOptions {
  range: true;
  value?: [IsoDate, IsoDate];
  /** Receives the first and last day, or an empty array after "Clear". */
  onChange?: (value: IsoDate[]) => void;
}

export type CalendarOptions = DayCalendarOptions | RangeCalendarOptions;

/**
 * Calendar for choosing a day, or a period with `range: true`.
 * The title switches to the months of the year.
 */
export function calendar(element: HTMLElement, options?: DayCalendarOptions): void;
export function calendar(element: HTMLElement, options: RangeCalendarOptions): void;
export function calendar(element: HTMLElement, options: CalendarOptions = {}): void {
  const { min, max, locale = 'en-GB', weekStart = 1, footer = false, clearable = false } = options;
  const labels = calendarLabels(locale, options.labels);

  const isDisabled = (date: IsoDate) => (!!min && date < min) || (!!max && date > max);
  const limit = (date: IsoDate) => {
    if (min && date < min) return min;
    if (max && date > max) return max;
    return date;
  };

  let selected: IsoDate[] = options.value ? [options.value].flat() : [];
  let focused = limit(selected[0] ?? toIsoDate(new Date()));
  let showMonths = false;

  const titleText = createElement('span', { ariaLive: 'polite' });
  const title = createElement(
    'button',
    { type: 'button', className: 'mc-button mc-calendar__title' },
    titleText,
  );
  const previous = createArrow('‹', -1);
  const next = createArrow('›', 1);
  const dayTable = createElement('table');
  const monthGrid = createElement('div', { className: 'mc-calendar__months', role: 'group' });

  element.replaceChildren(
    createElement('div', { className: 'mc-calendar__head' }, previous, title, next),
    dayTable,
    monthGrid,
    ...(footer || clearable ? [createFooter()] : []),
  );

  function createArrow(symbol: string, step: 1 | -1): HTMLButtonElement {
    const button = createElement(
      'button',
      { type: 'button', className: 'mc-button mc-button--icon' },
      symbol,
    );
    button.addEventListener('click', () => {
      focused = limit(addMonths(focused, showMonths ? step * 12 : step));
      render();
    });
    return button;
  }

  function createFooter(): HTMLElement {
    const container = createElement('div', { className: 'mc-calendar__foot' });
    const addButton = (label: string, onClick: () => void) => {
      const button = createElement('button', { type: 'button', className: 'mc-button' }, label);
      button.addEventListener('click', onClick);
      container.append(button);
      return button;
    };

    if (clearable) {
      addButton(labels.clear, () => {
        selected = [];
        render();
        if (options.range) options.onChange?.([]);
        else options.onChange?.('');
      });
    }
    if (footer) {
      const today = toIsoDate(new Date());
      const button = addButton(labels.today, () => {
        showMonths = false;
        choose(today);
      });
      button.disabled = isDisabled(today);
    }
    return container;
  }

  function choose(date: IsoDate): void {
    const completesRange = options.range && selected.length === 1;
    selected = completesRange ? [...selected, date].sort() : [date];
    focused = date;
    render(true);
    if (!options.range) options.onChange?.(date);
    else if (completesRange) options.onChange?.(selected);
  }

  function render(moveFocus = false): void {
    dayTable.hidden = showMonths;
    monthGrid.hidden = !showMonths;
    title.setAttribute('aria-expanded', String(showMonths));
    previous.setAttribute('aria-label', showMonths ? labels.previousYear : labels.previous);
    next.setAttribute('aria-label', showMonths ? labels.nextYear : labels.next);

    if (showMonths) renderMonths();
    else renderDays();
    if (moveFocus) query(showMonths ? monthGrid : dayTable, '[tabindex="0"]').focus();
  }

  function renderDays(): void {
    const date = parseIsoDate(focused);
    const [year, month] = [date.getFullYear(), date.getMonth()];
    const first = new Date(year, month, 1);
    const leadingDays = daysSinceWeekStart(first, weekStart);
    const start = addDays(toIsoDate(first), -leadingDays);
    const weeks = Math.ceil((leadingDays + daysInMonth(year, month)) / 7);

    const monthName = first.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
    titleText.textContent = monthName;
    dayTable.setAttribute('aria-label', monthName);

    const createRow = (week: number, createCell: (day: IsoDate) => HTMLElement) =>
      createElement(
        'tr',
        {},
        ...Array.from({ length: 7 }, (_, weekday) =>
          createCell(addDays(start, week * 7 + weekday)),
        ),
      );
    const createDay = (day: IsoDate) =>
      parseIsoDate(day).getMonth() === month ? createDayCell(day) : createElement('td');

    dayTable.replaceChildren(
      createElement('thead', {}, createRow(0, createWeekdayHeader)),
      createElement(
        'tbody',
        {},
        ...Array.from({ length: weeks }, (_, week) => createRow(week, createDay)),
      ),
    );
  }

  function createWeekdayHeader(day: IsoDate): HTMLElement {
    const date = parseIsoDate(day);
    return createElement('th', {
      scope: 'col',
      abbr: date.toLocaleDateString(locale, { weekday: 'long' }),
      textContent: date.toLocaleDateString(locale, { weekday: 'short' }),
    });
  }

  function createDayCell(day: IsoDate): HTMLElement {
    const date = parseIsoDate(day);
    const button = createElement('button', {
      type: 'button',
      className: 'mc-calendar__day',
      textContent: String(date.getDate()),
      disabled: isDisabled(day),
      tabIndex: day === focused ? 0 : -1,
    });
    button.dataset.date = day;
    button.setAttribute('aria-label', date.toLocaleDateString(locale, { dateStyle: 'full' }));
    button.setAttribute('aria-pressed', String(selected.includes(day)));
    if (day === toIsoDate(new Date())) button.setAttribute('aria-current', 'date');

    const inRange = selected.length === 2 && day >= selected[0] && day <= selected[1];
    return createElement('td', { className: inRange ? 'mc-calendar__range' : '' }, button);
  }

  function renderMonths(): void {
    const date = parseIsoDate(focused);
    const year = date.getFullYear();
    titleText.textContent = String(year);
    monthGrid.setAttribute('aria-label', String(year));
    monthGrid.replaceChildren(
      ...Array.from({ length: 12 }, (_, month) =>
        createMonthButton(year, month, month === date.getMonth()),
      ),
    );
  }

  function createMonthButton(year: number, month: number, isFocused: boolean): HTMLElement {
    const first = new Date(year, month, 1);
    const firstDay = toIsoDate(first);
    const lastDay = toIsoDate(new Date(year, month + 1, 0));
    const button = createElement('button', {
      type: 'button',
      className: 'mc-calendar__day',
      textContent: first.toLocaleDateString(locale, { month: 'short' }),
      disabled: (!!min && lastDay < min) || (!!max && firstDay > max),
      tabIndex: isFocused ? 0 : -1,
    });
    button.dataset.month = String(month);
    button.setAttribute(
      'aria-label',
      first.toLocaleDateString(locale, { month: 'long', year: 'numeric' }),
    );
    const isSelected = selected.some((day) => day >= firstDay && day <= lastDay);
    button.setAttribute('aria-pressed', String(isSelected));
    return button;
  }

  title.addEventListener('click', () => {
    showMonths = !showMonths;
    render();
  });

  dayTable.addEventListener('click', (event) => {
    const day = closestTarget(event, '[data-date]')?.dataset.date;
    if (day) choose(day);
  });

  dayTable.addEventListener('keydown', (event) => {
    const forward = isRightToLeft(element) ? -1 : 1;
    const weekday = daysSinceWeekStart(parseIsoDate(focused), weekStart);
    const months = event.shiftKey ? 12 : 1;
    const target = matchKey(event, {
      ArrowLeft: addDays(focused, -forward),
      ArrowRight: addDays(focused, forward),
      ArrowUp: addDays(focused, -7),
      ArrowDown: addDays(focused, 7),
      Home: addDays(focused, -weekday),
      End: addDays(focused, 6 - weekday),
      PageUp: addMonths(focused, -months),
      PageDown: addMonths(focused, months),
    });
    if (!target) return;
    event.preventDefault();
    focused = limit(target);
    render(true);
  });

  monthGrid.addEventListener('click', (event) => {
    const month = closestTarget(event, '[data-month]')?.dataset.month;
    if (!month) return;
    focused = limit(addMonths(focused, Number(month) - parseIsoDate(focused).getMonth()));
    showMonths = false;
    render(true);
  });

  monthGrid.addEventListener('keydown', (event) => {
    const forward = isRightToLeft(element) ? -1 : 1;
    const months = matchKey(event, {
      ArrowLeft: -forward,
      ArrowRight: forward,
      ArrowUp: -3,
      ArrowDown: 3,
      PageUp: -12,
      PageDown: 12,
    });
    if (!months) return;
    event.preventDefault();
    focused = limit(addMonths(focused, months));
    render(true);
  });

  render();
}
