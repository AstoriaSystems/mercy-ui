// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { createElement, query } from '../utilities/dom.js';

const SUCCESS_DURATION = 6000;

const ICONS = {
  ok: 'M4 12.5l5 5L20 6.5',
  danger: 'M12 8v5m0 3.5v.01M12 3l9.5 17h-19z',
  close: 'M6 6l12 12M18 6L6 18',
};

export interface ToastOptions {
  title: string;
  text?: string;
  kind?: 'ok' | 'danger';
  /** Accessible name of the close button. */
  closeLabel?: string;
}

/** Shows a message. Success messages close after six seconds, errors stay until they are closed. */
export function toast(
  container: HTMLElement,
  { title, text = '', kind = 'ok', closeLabel = 'Close' }: ToastOptions,
): HTMLElement {
  const element = createElement('div', { className: `mc-toast mc-toast--${kind}` });
  element.setAttribute('role', kind === 'danger' ? 'alert' : 'status');
  element.innerHTML = `
    ${icon(ICONS[kind] ?? ICONS.ok)}
    <div class="mc-toast__text"><p class="mc-toast__title"></p><p class="mc-muted"></p></div>
    <button type="button" class="mc-button mc-button--icon">${icon(ICONS.close)}</button>`;

  // Set as text, never as HTML: titles often contain user input.
  query(element, '.mc-toast__title').textContent = title;
  query(element, '.mc-muted').textContent = text;

  const closeButton = query(element, 'button');
  closeButton.setAttribute('aria-label', closeLabel);
  closeButton.addEventListener('click', () => element.remove());

  container.append(element);
  if (kind === 'ok') setTimeout(() => element.remove(), SUCCESS_DURATION);
  return element;
}

function icon(path: string): string {
  return `<svg class="mc-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
}
