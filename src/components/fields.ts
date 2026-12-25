// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { closestTarget, dispatchValueEvents, matchKey, query, queryAll } from '../utilities/dom.js';

const FEEDBACK_DURATION = 2000;

/** File field with drag and drop. */
export function fileDrop(element: HTMLElement, onFiles: (files: File[]) => void): void {
  const input = query<HTMLInputElement>(element, 'input[type="file"]');
  input.addEventListener('change', () => onFiles([...(input.files ?? [])]));

  const highlight = (active: boolean) => () => {
    element.classList.toggle('mc-file--over', active);
  };
  element.addEventListener('dragenter', highlight(true));
  element.addEventListener('dragleave', highlight(false));
  element.addEventListener('drop', highlight(false));
}

export interface CopyLabels {
  copied?: string;
  failed?: string;
}

/** Copies the input of an `.mc-inputgroup` or the `<pre>` of an `.mc-codeblock`. */
export function copyField(
  element: HTMLElement,
  { copied = 'Copied', failed = 'Press Ctrl+C' }: CopyLabels = {},
): void {
  const source = query<HTMLInputElement | HTMLPreElement>(element, 'input, pre');
  const button = query(element, 'button');
  const label = button.textContent;

  async function copy(): Promise<void> {
    const isInput = source instanceof HTMLInputElement;
    try {
      await navigator.clipboard.writeText(isInput ? source.value : (source.textContent ?? ''));
      button.textContent = copied;
    } catch {
      // Without clipboard permission the text is selected, so that it can be copied by hand.
      if (isInput) source.select();
      else getSelection()?.selectAllChildren(source);
      button.textContent = failed;
    }
    setTimeout(() => {
      button.textContent = label;
    }, FEEDBACK_DURATION);
  }
  button.addEventListener('click', () => void copy());
}

export interface ToggleOptions {
  /** Only one button can be active. */
  single?: boolean;
}

/** Buttons with `aria-pressed`. */
export function toggles(
  element: HTMLElement,
  onChange?: (active: HTMLElement[]) => void,
  { single = false }: ToggleOptions = {},
): void {
  element.addEventListener('click', (event) => {
    const button = closestTarget(event, '[aria-pressed]');
    if (!button) return;

    const pressed = single || button.getAttribute('aria-pressed') !== 'true';
    if (single) {
      for (const other of queryAll(element, '[aria-pressed]')) {
        other.setAttribute('aria-pressed', 'false');
      }
    }
    button.setAttribute('aria-pressed', String(pressed));
    onChange?.(queryAll(element, '[aria-pressed="true"]'));
  });
}

/** Number field between a button for less and a button for more. */
export function numberField(element: HTMLElement): void {
  const input = query<HTMLInputElement>(element, 'input');
  const [less, more] = queryAll<HTMLButtonElement>(element, 'button');

  function update(): void {
    less.disabled = input.min !== '' && input.valueAsNumber <= Number(input.min);
    more.disabled = input.max !== '' && input.valueAsNumber >= Number(input.max);
  }

  less.addEventListener('click', () => {
    input.stepDown();
    dispatchValueEvents(input);
  });
  more.addEventListener('click', () => {
    input.stepUp();
    dispatchValueEvents(input);
  });
  input.addEventListener('input', update);
  update();
}

/** One-time code with one input per character. Supports paste and autofill. */
export function codeInput(element: HTMLElement, onComplete?: (code: string) => void): void {
  const inputs = queryAll<HTMLInputElement>(element, 'input');

  function fill(start: number, text: string): void {
    const characters = Array.from(text.replace(/[\s-]/g, '')).slice(0, inputs.length - start);
    characters.forEach((character, offset) => {
      inputs[start + offset].value = character;
    });
    inputs[Math.min(start + characters.length, inputs.length - 1)].focus();
    if (inputs.every((input) => input.value)) {
      onComplete?.(inputs.map((input) => input.value).join(''));
    }
  }

  inputs.forEach((input, index) => {
    input.addEventListener('focus', () => input.select());

    input.addEventListener('input', () => {
      const text = input.value;
      if (!text) return;
      input.value = '';
      fill(index, text);
    });

    input.addEventListener('paste', (event) => {
      event.preventDefault();
      fill(index, event.clipboardData?.getData('text') ?? '');
    });

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Backspace' && !input.value && index > 0) {
        event.preventDefault();
        inputs[index - 1].value = '';
        inputs[index - 1].focus();
        return;
      }
      const next = matchKey(event, { ArrowLeft: index - 1, ArrowRight: index + 1 });
      if (next === undefined || !inputs[next]) return;
      event.preventDefault();
      inputs[next].focus();
    });
  });
}
