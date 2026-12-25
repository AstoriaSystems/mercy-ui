// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

/** Calendar date without time, for example '2027-01-14'. */
export type IsoDate = string;

export function toIsoDate(date: Date): IsoDate {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Midnight in the local time zone. */
export function parseIsoDate(value: IsoDate): Date {
  return new Date(`${value}T00:00`);
}

export function addDays(value: IsoDate, days: number): IsoDate {
  const date = parseIsoDate(value);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

/** Keeps the day of the month where possible: 31 January plus one month is 28 February. */
export function addMonths(value: IsoDate, months: number): IsoDate {
  const date = parseIsoDate(value);
  const day = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + months);
  date.setDate(Math.min(day, daysInMonth(date.getFullYear(), date.getMonth())));
  return toIsoDate(date);
}

/** @param month Zero-based, as in `Date`. */
export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/** Days since the start of the week. @param weekStart 0 for Sunday, 1 for Monday. */
export function daysSinceWeekStart(date: Date, weekStart: number): number {
  return (date.getDay() - weekStart + 7) % 7;
}
