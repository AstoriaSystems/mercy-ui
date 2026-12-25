// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { addDays, daysInMonth, daysSinceWeekStart, toIsoDate } from '../utilities/dates.js';
import type { IsoDate } from '../utilities/dates.js';
import { parseIsoDate } from '../utilities/dates.js';
import { createElement } from '../utilities/dom.js';

export interface CalendarEvent {
  date: IsoDate;
  title: string;
  color?: 1 | 2 | 3 | 4;
}

export interface MonthCalendarOptions {
  year: number;
  /** 1 for January. */
  month: number;
  events?: CalendarEvent[];
  locale?: string;
  /** 0 for Sunday, 1 for Monday. */
  weekStart?: number;
  today?: Date;
}

/** Renders a month with its events into a table. */
export function monthCalendar(
  table: HTMLTableElement,
  {
    year,
    month,
    events = [],
    locale = 'en-GB',
    weekStart = 1,
    today = new Date(),
  }: MonthCalendarOptions,
): void {
  const first = new Date(year, month - 1, 1);
  const leadingDays = daysSinceWeekStart(first, weekStart);
  const weeks = Math.ceil((leadingDays + daysInMonth(year, month - 1)) / 7);
  const start = addDays(toIsoDate(first), -leadingDays);
  const todayIso = toIsoDate(today);

  const createWeek = <T>(week: number, createCell: (date: IsoDate) => T): T[] =>
    Array.from({ length: 7 }, (_, weekday) => createCell(addDays(start, week * 7 + weekday)));

  const createHeader = (date: IsoDate) =>
    createElement('th', {
      scope: 'col',
      abbr: parseIsoDate(date).toLocaleDateString(locale, { weekday: 'long' }),
      textContent: parseIsoDate(date).toLocaleDateString(locale, { weekday: 'short' }),
    });

  function createDay(iso: IsoDate): HTMLTableCellElement {
    const date = parseIsoDate(iso);
    const cell = createElement(
      'td',
      { className: date.getMonth() === month - 1 ? '' : 'mc-out' },
      createElement('span', { className: 'mc-month__day' }, String(date.getDate())),
    );
    if (iso === todayIso) cell.setAttribute('aria-current', 'date');
    cell.append(...events.filter((event) => event.date === iso).map(createEvent));
    return cell;
  }

  const caption = first.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
  table.replaceChildren(
    createElement('caption', { className: 'mc-visually-hidden' }, caption),
    createElement('thead', {}, createElement('tr', {}, ...createWeek(0, createHeader))),
    createElement(
      'tbody',
      {},
      ...Array.from({ length: weeks }, (_, week) =>
        createElement('tr', {}, ...createWeek(week, createDay)),
      ),
    ),
  );
}

function createEvent({ title, color = 1 }: CalendarEvent): HTMLElement {
  const className = color > 1 ? `mc-event mc-event--${color}` : 'mc-event';
  return createElement('span', { className, title }, title);
}
