// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { placeNextTo } from '../utilities/position.js';
import type { PlacementOptions } from '../utilities/position.js';

const HOVER_OPEN_DELAY = 250;
const HOVER_CLOSE_DELAY = 200;

export interface PopoverOptions extends PlacementOptions {
  /** Hover card: opens on hover and keyboard focus. */
  hover?: boolean;
  /** Element to align with. Default: the button. */
  anchor?: Element;
}

export interface Popover {
  show: () => void;
  hide: () => void;
}

/** Connects a button with a panel that has the `popover` attribute. */
export function popover(
  button: HTMLButtonElement,
  panel: HTMLElement,
  { hover = false, anchor = button, ...placement }: PopoverOptions = {},
): Popover {
  const isOpen = () => panel.matches(':popover-open');
  const updatePosition = () => placeNextTo(panel, anchor.getBoundingClientRect(), placement);

  function show(): void {
    if (isOpen()) return;
    panel.showPopover();
    updatePosition();
  }

  function hide(): void {
    if (isOpen()) panel.hidePopover();
  }

  panel.addEventListener('toggle', (event) => {
    const open = event.newState === 'open';
    if (!hover) button.setAttribute('aria-expanded', String(open));
    for (const type of ['scroll', 'resize']) {
      if (open) window.addEventListener(type, updatePosition, true);
      else window.removeEventListener(type, updatePosition, true);
    }
  });

  if (hover) {
    openOnHover(button, panel, show, hide);
  } else {
    button.setAttribute('aria-expanded', 'false');
    // The native relation keeps "click again to close" and the focus order correct.
    button.popoverTargetElement = panel;
    panel.addEventListener('beforetoggle', (event) => {
      if (event.newState === 'open') requestAnimationFrame(updatePosition);
    });
  }

  return { show, hide };
}

function openOnHover(
  button: HTMLElement,
  panel: HTMLElement,
  show: () => void,
  hide: () => void,
): void {
  let timer: ReturnType<typeof setTimeout>;
  const schedule = (action: () => void, delay: number) => {
    clearTimeout(timer);
    timer = setTimeout(action, delay);
  };

  for (const element of [button, panel]) {
    element.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'touch') schedule(show, HOVER_OPEN_DELAY);
    });
    element.addEventListener('pointerleave', () => schedule(hide, HOVER_CLOSE_DELAY));
  }
  button.addEventListener('focus', () => {
    if (button.matches(':focus-visible')) show();
  });
  button.addEventListener('blur', () => schedule(hide, HOVER_CLOSE_DELAY));
  button.addEventListener('click', show);
}
