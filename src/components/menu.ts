// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { closestTarget, isRightToLeft, matchKey, query, queryAll } from '../utilities/dom.js';
import { placeNextTo } from '../utilities/position.js';

const MENU_ITEM = '[role="menuitem"]';

export interface Menu {
  /** @param last Focuses the last item instead of the first. */
  open(last?: boolean): void;
  close(focusButton?: boolean): void;
}

/** Menu button followed by a `[role="menu"]`. */
export function menu(element: HTMLElement): Menu {
  const button = query(element, '[aria-haspopup]');
  const list = query(element, '[role="menu"]');

  function open(last = false): void {
    list.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    enabledItems(list)
      .at(last ? -1 : 0)
      ?.focus();
  }

  function close(focusButton = false): void {
    list.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    if (focusButton) button.focus();
  }

  button.addEventListener('click', () => {
    if (list.hidden) open();
    else close(true);
  });

  button.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    open(event.key === 'ArrowUp');
  });

  list.addEventListener('click', (event) => {
    if (closestTarget(event, MENU_ITEM)) close(true);
  });

  list.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      close(true);
      return;
    }
    moveFocus(event, list);
  });

  element.addEventListener('focusout', (event) => {
    if (!element.contains(event.relatedTarget as Node | null)) close();
  });

  return { open, close };
}

/** Several `.mc-menu` in a `[role="menubar"]`. Left and right arrow keys move between them. */
export function menubar(bar: HTMLElement): void {
  const menus = queryAll(bar, '.mc-menu').map((element) => ({
    element,
    button: query(element, '[aria-haspopup]'),
    ...menu(element),
  }));

  const makeTabbable = (active: (typeof menus)[number]) => {
    for (const item of menus) item.button.tabIndex = item === active ? 0 : -1;
  };
  if (menus.length) makeTabbable(menus[0]);

  bar.addEventListener('keydown', (event) => {
    const step = matchKey(event, { ArrowRight: 1, ArrowLeft: -1 });
    const index = menus.findIndex(({ element }) => element.contains(document.activeElement));
    if (!step || index < 0) return;
    event.preventDefault();

    const wasOpen = menus[index].button.getAttribute('aria-expanded') === 'true';
    const direction = isRightToLeft(bar) ? -step : step;
    const next = menus[(index + direction + menus.length) % menus.length];
    makeTabbable(next);
    next.button.focus();
    if (wasOpen) next.open();
  });
}

/**
 * Opens a `[role="menu"]` with the `popover` attribute on right click, long press or
 * with the menu key.
 */
export function contextMenu(area: HTMLElement, list: HTMLElement): void {
  let previousFocus: Element | null = null;

  // Releasing the right mouse button would close an automatic popover in some browsers.
  list.popover = 'manual';
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (isOpen() && !list.contains(event.target as Node)) list.hidePopover();
    },
    true,
  );

  const isOpen = () => list.matches(':popover-open');

  function close(): void {
    list.hidePopover();
    if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
  }

  area.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    previousFocus = document.activeElement;
    if (!isOpen()) list.showPopover();
    const { x, y } = menuPosition(event);
    placeNextTo(list, { left: x, right: x, top: y, bottom: y }, { gap: 0 });
    enabledItems(list)[0]?.focus({ preventScroll: true });
  });

  list.addEventListener('click', (event) => {
    if (closestTarget(event, MENU_ITEM)) close();
  });

  list.addEventListener('keydown', (event) => {
    if (event.key === 'Tab' || event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    moveFocus(event, list);
  });
}

function enabledItems(list: HTMLElement): HTMLElement[] {
  return queryAll(list, `${MENU_ITEM}:not(:disabled)`);
}

function moveFocus(event: KeyboardEvent, list: HTMLElement): void {
  const items = enabledItems(list);
  const index = items.indexOf(document.activeElement as HTMLElement);
  const next = matchKey(event, { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: -1 });
  if (next === undefined) return;
  event.preventDefault();
  items.at(next % items.length)?.focus();
}

/** The menu key reports no pointer position, the menu then opens at the focused element. */
function menuPosition(event: MouseEvent): { x: number; y: number } {
  if (event.clientX || event.clientY) return { x: event.clientX, y: event.clientY };
  const { left, top } = (event.target as Element).getBoundingClientRect();
  return { x: left + 8, y: top + 8 };
}
