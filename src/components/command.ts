// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { closestTarget, matchKey, query, queryAll } from '../utilities/dom.js';
import { ActiveOptions } from '../utilities/listbox.js';

export interface CommandOptions {
  /** Key that opens the palette together with Ctrl or Cmd. An empty string disables the shortcut. */
  key?: string;
}

export interface CommandPalette {
  open(): void;
  /** Removes the keyboard shortcut. */
  destroy(): void;
}

/**
 * Command palette in a `<dialog>`. Options can provide a `data-value` and further
 * search terms in `data-keywords`.
 */
export function command(
  dialog: HTMLDialogElement,
  onRun: (value: string, option: HTMLElement) => void,
  { key = 'k' }: CommandOptions = {},
): CommandPalette {
  const input = query<HTMLInputElement>(dialog, 'input');
  const emptyMessage = dialog.querySelector<HTMLElement>('.mc-command__empty');
  const items = new ActiveOptions(dialog, input);
  items.options.forEach((option, index) => {
    option.id ||= `mc-command-${index + 1}`;
  });

  function filter(): void {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    for (const option of items.options) {
      const text = `${option.textContent} ${option.dataset.keywords ?? ''}`.toLowerCase();
      option.hidden = !words.every((word) => text.includes(word));
    }
    for (const group of queryAll(dialog, '[role="group"]')) {
      group.hidden = !group.querySelector('[role="option"]:not([hidden])');
    }
    if (emptyMessage) emptyMessage.hidden = items.visible.length > 0;
    items.activate(items.visible[0] ?? null);
  }

  function open(): void {
    if (dialog.open) return;
    input.value = '';
    dialog.showModal();
    filter();
    input.focus();
  }

  function run(option: HTMLElement): void {
    dialog.close();
    onRun(option.dataset.value ?? option.textContent?.trim() ?? '', option);
  }

  input.addEventListener('input', filter);

  input.addEventListener('keydown', (event) => {
    const step = matchKey<1 | -1>(event, { ArrowDown: 1, ArrowUp: -1 });
    if (step) {
      event.preventDefault();
      items.move(step);
    }
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      if (items.active) run(items.active);
    }
  });

  dialog.addEventListener('click', (event) => {
    const option = closestTarget(event, '[role="option"]');
    if (option) run(option);
    else if (event.target === dialog) dialog.close();
  });

  function handleShortcut(event: KeyboardEvent): void {
    const modifier = (event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey;
    if (!key || !modifier || event.key.toLowerCase() !== key) return;
    // Ignore palettes in parts of the page that are currently hidden.
    if (dialog.parentElement?.checkVisibility?.() === false) return;
    event.preventDefault();
    open();
  }
  document.addEventListener('keydown', handleShortcut);

  return {
    open,
    destroy() {
      document.removeEventListener('keydown', handleShortcut);
    },
  };
}
