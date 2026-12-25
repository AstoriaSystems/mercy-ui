// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

const MINUTES_PER_DAY = 1440;
const MILLISECONDS_PER_DAY = 864e5;

const TIME_FORMAT: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };
const DATE_FORMAT: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
const MONTH_FORMAT: Intl.DateTimeFormatOptions = { month: 'short' };
const YEAR_FORMAT: Intl.DateTimeFormatOptions = { year: 'numeric' };

interface TimeUnit {
  /** Number of the unit a date belongs to. A label is placed where it changes. */
  index(date: Date): number;
  format(date: Date, spansSeveralDays: boolean): Intl.DateTimeFormatOptions;
}

const DAY_UNITS: TimeUnit[] = [
  { index: dayNumber, format: () => DATE_FORMAT },
  // 1 January 1970 was a Thursday. The offset lets weeks start on Monday.
  { index: (date) => Math.floor((dayNumber(date) + 3) / 7), format: () => DATE_FORMAT },
  { index: (date) => date.getFullYear() * 12 + date.getMonth(), format: monthOrYear },
  {
    index: (date) => date.getFullYear() * 4 + Math.floor(date.getMonth() / 3),
    format: monthOrYear,
  },
  { index: (date) => date.getFullYear(), format: () => YEAR_FORMAT },
];

const MINUTE_UNITS: TimeUnit[] = [5, 15, 30, 60, 180, 360, 720].map((minutes) => ({
  index: (date) => Math.floor((dayNumber(date) * MINUTES_PER_DAY + minutesOfDay(date)) / minutes),
  format: (date, spansSeveralDays) =>
    spansSeveralDays && minutesOfDay(date) === 0 ? DATE_FORMAT : TIME_FORMAT,
}));

export type TimeTick = [index: number, text: string];

/**
 * Labels at full hours, days, weeks, months or years, using the finest unit that fits.
 *
 * @param fits Decides whether labels at the given indices have enough room.
 */
export function timeTicks(
  labels: string[],
  locale: string | undefined,
  fits: (indices: number[], getTexts: () => string[]) => boolean,
): TimeTick[] {
  if (!labels.length) return [];

  const dates = labels.map(parseTimeLabel);
  const spansSeveralDays = dayNumber(dates[0]) !== dayNumber(dates[dates.length - 1]);
  const units = hasTime(labels[0]) ? [...MINUTE_UNITS, ...DAY_UNITS] : DAY_UNITS;

  for (const unit of units) {
    const indices = findUnitStarts(dates, unit);
    if (indices.length < 2) break;
    const getTexts = () =>
      indices.map((index) =>
        dates[index].toLocaleString(locale, unit.format(dates[index], spansSeveralDays)),
      );
    if (fits(indices, getTexts)) {
      const texts = getTexts();
      return indices.map((index, position) => [index, texts[position]]);
    }
  }
  return [];
}

/** Full date or time for tooltip and data table. */
export function formatTimeLabel(label: string, locale: string | undefined): string {
  const format: Intl.DateTimeFormatOptions = hasTime(label)
    ? { ...DATE_FORMAT, ...TIME_FORMAT }
    : { weekday: 'short', ...DATE_FORMAT, ...YEAR_FORMAT };
  return parseTimeLabel(label).toLocaleString(locale, format);
}

function findUnitStarts(dates: Date[], unit: TimeUnit): number[] {
  const starts: number[] = [];
  // The first value counts only if a unit starts exactly there.
  let previous = unit.index(new Date(dates[0].getTime() - 1));
  dates.forEach((date, index) => {
    const current = unit.index(date);
    if (current !== previous) starts.push(index);
    previous = current;
  });
  return starts;
}

function parseTimeLabel(label: string): Date {
  return new Date(hasTime(label) ? label : `${label}T00:00`);
}

function hasTime(label: string): boolean {
  return label.includes('T');
}

/** Days since 1970 in local time, independent of daylight saving time. */
function dayNumber(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MILLISECONDS_PER_DAY;
}

function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

function monthOrYear(date: Date): Intl.DateTimeFormatOptions {
  return date.getMonth() === 0 ? YEAR_FORMAT : MONTH_FORMAT;
}
