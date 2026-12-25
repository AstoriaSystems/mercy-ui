// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { closestTarget, matchKey, query } from '../utilities/dom.js';
import { ActiveOptions } from '../utilities/listbox.js';

export interface Combobox {
  value: string;
}

/** Select with search. Typing filters, arrow keys move, Enter selects, Escape closes. */
export function combobox(element: HTMLElement, onChange?: (value: string) => void): Combobox {
  const input = query<HTMLInputElement>(element, 'input');
  const list = query(element, '[role="listbox"]');
  const emptyMessage = element.querySelector<HTMLElement>('.mc-combobox__empty');
  const items = new ActiveOptions(list, input);
  let value = input.value;

  function open(search = ''): void {
    const term = search.toLowerCase();
    for (const option of items.options) {
      option.hidden = !option.textContent?.toLowerCase().includes(term);
    }
    if (emptyMessage) emptyMessage.hidden = items.visible.length > 0;
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    items.activate(items.visible.find((option) => option.dataset.value === value) ?? null);
  }

  function close(): void {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    items.activate(null);
    input.value = value;
  }

  function choose(option: HTMLElement): void {
    value = option.dataset.value ?? '';
    close();
    onChange?.(value);
  }

  input.addEventListener('click', () => {
    if (!list.hidden) return;
    open();
    input.select();
  });

  input.addEventListener('input', () => {
    open(input.value);
    items.activate(items.visible[0] ?? null);
  });

  input.addEventListener('blur', close);

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !list.hidden) {
      event.stopPropagation();
      close();
      return;
    }
    if (event.key === 'Enter' && !list.hidden && items.active) {
      event.preventDefault();
      choose(items.active);
      return;
    }
    const step = matchKey<1 | -1>(event, { ArrowDown: 1, ArrowUp: -1 });
    if (!step) return;
    event.preventDefault();
    if (list.hidden) open();
    else items.move(step);
  });

  // mousedown instead of click, because the input loses focus before a click arrives.
  list.addEventListener('mousedown', (event) => {
    event.preventDefault();
    const option = closestTarget(event, '[role="option"]');
    if (option) choose(option);
  });

  return {
    get value() {
      return value;
    },
    set value(next) {
      value = next;
      input.value = next;
    },
  };
}
