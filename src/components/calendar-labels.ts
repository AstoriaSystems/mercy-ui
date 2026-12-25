// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

export interface CalendarLabels {
  previous: string;
  next: string;
  previousYear: string;
  nextYear: string;
  today: string;
  clear: string;
  open: string;
}

const ENGLISH = {
  previous: 'Previous month',
  next: 'Next month',
  previousYear: 'Previous year',
  nextYear: 'Next year',
};

/** Texts of the calendar. The browser translates everything except `clear` and `open`. */
export function calendarLabels(
  locale: string,
  labels: Partial<CalendarLabels> = {},
): CalendarLabels {
  const format = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const today = format.format(0, 'day');
  const isEnglish = /^en\b/.test(locale);

  return {
    ...(isEnglish
      ? ENGLISH
      : {
          previous: format.format(-1, 'month'),
          next: format.format(1, 'month'),
          previousYear: format.format(-1, 'year'),
          nextYear: format.format(1, 'year'),
        }),
    today: today.charAt(0).toLocaleUpperCase(locale) + today.slice(1),
    clear: 'Clear',
    open: 'Choose date',
    ...labels,
  };
}
