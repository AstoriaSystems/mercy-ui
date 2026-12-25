// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { createElement, dispatchValueEvents, query } from '../utilities/dom.js';
import { calendarLabels } from './calendar-labels.js';
import type { CalendarLabels } from './calendar-labels.js';
import { calendar } from './calendar.js';
import { popover } from './popover.js';

const CALENDAR_ICON = `
  <svg class="mc-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 6h16v14H4zM4 10.5h16M8 3.5V8m8-4.5V8"/>
  </svg>`;

export interface DateFieldOptions {
  /** Default: the `lang` attribute of the page. */
  locale?: string;
  /** 0 for Sunday, 1 for Monday. */
  weekStart?: number;
  labels?: Partial<CalendarLabels>;
}

/**
 * Opens the calendar of the design system for an `<input type="date">`.
 *
 * Typing, `min`, `max`, `required` and the submitted value stay native.
 * Touch devices keep the date picker of the system.
 */
export function dateField(
  input: HTMLInputElement,
  { locale = pageLanguage(input), weekStart, labels }: DateFieldOptions = {},
): void {
  if (matchMedia('(pointer: coarse)').matches) return;

  const text = calendarLabels(locale, labels);
  const accessibleName = [fieldName(input), text.open].filter(Boolean).join(': ');

  const button = createElement('button', { type: 'button', className: 'mc-date__button' });
  button.innerHTML = CALENDAR_ICON;
  button.setAttribute('aria-label', accessibleName);

  const content = createElement('div', { className: 'mc-calendar' });
  const panel = createElement(
    'div',
    { className: 'mc-popover', popover: 'auto', role: 'dialog' },
    content,
  );
  panel.setAttribute('aria-label', accessibleName);

  const container = createElement('span', { className: 'mc-date' });
  input.replaceWith(container);
  container.append(input, button, panel);

  const isLocked = () => input.matches(':disabled') || input.readOnly;
  button.disabled = isLocked();

  const { show, hide } = popover(button, panel, { anchor: container });

  panel.addEventListener('beforetoggle', (event) => {
    if (event.newState !== 'open') return;
    if (isLocked()) {
      event.preventDefault();
      return;
    }
    // Rendered on every opening, because value, min and max may have changed.
    calendar(content, {
      value: input.value,
      min: input.min,
      max: input.max,
      locale,
      weekStart,
      labels: text,
      footer: true,
      clearable: !input.required,
      onChange(date) {
        input.value = date;
        dispatchValueEvents(input);
        hide();
        button.focus();
      },
    });
  });

  panel.addEventListener('toggle', (event) => {
    if (event.newState !== 'open') return;
    query(panel, 'table [tabindex="0"]').focus({ preventScroll: true });
  });

  // Keep the browser from opening its own calendar.
  input.addEventListener('click', (event) => event.preventDefault());
  input.addEventListener('keydown', (event) => {
    const opensPicker =
      event.key === 'F4' || event.key === ' ' || (event.altKey && event.key === 'ArrowDown');
    if (!opensPicker) return;
    event.preventDefault();
    show();
  });
}

function pageLanguage(element: Element): string {
  return element.closest<HTMLElement>('[lang]')?.lang || 'en-GB';
}

function fieldName(input: HTMLInputElement): string | undefined {
  return input.getAttribute('aria-label') ?? input.labels?.[0]?.textContent?.trim();
}
