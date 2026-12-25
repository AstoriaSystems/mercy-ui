// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import {
  closestTarget,
  createElement,
  isRightToLeft,
  matchKey,
  queryAll,
} from '../utilities/dom.js';

const CARD = 'mc-kanban__card';
const LIFTED = 'mc-kanban__card--lifted';
const DRAGGING = 'mc-kanban__card--dragging';
const LIST_OVER = 'mc-kanban__list--over';

export interface KanbanMove {
  card: HTMLElement;
  from: HTMLElement;
  to: HTMLElement;
  /** New position in the target list, starting at 0. */
  index: number;
}

/** Announcements for screen readers. */
export interface KanbanLabels {
  lifted: string;
  moved: (column: string, position: number, total: number) => string;
  dropped: string;
  cancelled: string;
}

const DEFAULT_LABELS: KanbanLabels = {
  lifted: 'Lifted. Use the arrow keys to move, Space to drop, Escape to cancel.',
  moved: (column, position, total) => `${column}, position ${position} of ${total}`,
  dropped: 'Dropped.',
  cancelled: 'Cancelled.',
};

interface ActiveCard {
  card: HTMLElement;
  list: HTMLElement;
  next: Element | null;
}

/**
 * Kanban board for mouse and keyboard.
 * Space lifts a card, arrow keys move it, Space drops it and Escape cancels.
 */
export function kanban(
  board: HTMLElement,
  onMove?: (move: KanbanMove) => void,
  labels: Partial<KanbanLabels> = {},
): void {
  const text = { ...DEFAULT_LABELS, ...labels };
  const lists = queryAll(board, '.mc-kanban__list');
  /** The card being moved and where it came from. */
  let active: ActiveCard | null = null;

  const announcer = createElement('div', { className: 'mc-visually-hidden' });
  announcer.setAttribute('aria-live', 'assertive');
  board.after(announcer);
  const announce = (message: string) => {
    announcer.textContent = message;
  };

  function updateCounts(): void {
    for (const list of lists) {
      const count = list.closest('.mc-kanban__column')?.querySelector('.mc-kanban__count');
      if (count) count.textContent = String(list.children.length);
    }
  }

  function start(card: HTMLElement): void {
    active = { card, list: card.parentElement as HTMLElement, next: card.nextElementSibling };
  }

  function finish(): void {
    if (!active) return;
    const { card, list: from, next } = active;
    const to = card.parentElement as HTMLElement;
    const hasMoved = to !== from || card.nextElementSibling !== next;
    reset();
    if (hasMoved) onMove?.({ card, from, to, index: indexOf(card) });
  }

  function cancel(): void {
    if (!active) return;
    active.list.insertBefore(active.card, active.next);
    reset();
  }

  function reset(): void {
    active?.card.classList.remove(LIFTED, DRAGGING);
    active = null;
    clearHighlight();
    updateCounts();
  }

  function clearHighlight(): void {
    for (const list of lists) list.classList.remove(LIST_OVER);
  }

  // Mouse

  board.addEventListener('dragstart', (event) => {
    const card = closestTarget(event, `.${CARD}`);
    if (!card || !event.dataTransfer) return;
    cancel();
    start(card);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', card.id);
    // One frame later, so that the drag image keeps the normal appearance.
    requestAnimationFrame(() => card.classList.add(DRAGGING));
  });

  function dragOver(event: DragEvent): void {
    const column = closestTarget(event, '.mc-kanban__column');
    const list = column?.querySelector<HTMLElement>('.mc-kanban__list');
    if (!active || !list) return;
    event.preventDefault();
    clearHighlight();
    list.classList.add(LIST_OVER);

    const { card } = active;
    const next = cardBelow(list, card, event.clientY);
    if (card.parentElement !== list || card.nextElementSibling !== next) {
      list.insertBefore(card, next);
    }
  }
  // Quick movements can end before the first dragover event.
  board.addEventListener('dragenter', dragOver);
  board.addEventListener('dragover', dragOver);

  board.addEventListener('drop', (event) => {
    if (!active) return;
    event.preventDefault();
    finish();
  });
  board.addEventListener('dragend', cancel);

  // Keyboard

  board.addEventListener('keydown', (event) => {
    const card = event.target as HTMLElement;
    if (!card.classList.contains(CARD)) return;
    const isLifted = active?.card === card;

    if (event.key === ' ') {
      event.preventDefault();
      if (isLifted) {
        finish();
        announce(text.dropped);
      } else {
        start(card);
        card.classList.add(LIFTED);
        announce(text.lifted);
      }
      return;
    }

    if (event.key === 'Escape' && isLifted) {
      event.stopPropagation();
      cancel();
      card.focus();
      announce(text.cancelled);
      return;
    }

    const forward = isRightToLeft(board) ? -1 : 1;
    const columns = matchKey(event, { ArrowLeft: -forward, ArrowRight: forward }) ?? 0;
    const rows = matchKey(event, { ArrowUp: -1, ArrowDown: 1 }) ?? 0;
    if (!columns && !rows) return;
    event.preventDefault();

    const targetList = lists[lists.indexOf(card.parentElement as HTMLElement) + columns];
    if (!targetList) return;
    if (isLifted) moveCard(card, targetList, rows);
    else focusNeighbour(card, targetList, rows);
  });

  function moveCard(card: HTMLElement, list: HTMLElement, rows: number): void {
    if (rows < 0) card.previousElementSibling?.before(card);
    else if (rows > 0) card.nextElementSibling?.after(card);
    else list.insertBefore(card, list.children[indexOf(card)] ?? null);
    card.focus();
    updateCounts();
    const column = list.getAttribute('aria-label') ?? '';
    announce(text.moved(column, indexOf(card) + 1, list.children.length));
  }

  function focusNeighbour(card: HTMLElement, list: HTMLElement, rows: number): void {
    const index = rows ? indexOf(card) + rows : Math.min(indexOf(card), list.children.length - 1);
    (list.children[index] as HTMLElement | undefined)?.focus();
  }

  // Losing focus while lifted cancels. Moving a card also triggers focusout, so check afterwards.
  board.addEventListener('focusout', () => {
    requestAnimationFrame(() => {
      const isLifted = active?.card.classList.contains(LIFTED);
      if (isLifted && document.activeElement !== active?.card) cancel();
    });
  });

  updateCounts();
}

function indexOf(card: HTMLElement): number {
  return card.parentElement ? [...card.parentElement.children].indexOf(card) : -1;
}

/** First card whose centre lies below the pointer. */
function cardBelow(list: HTMLElement, dragged: HTMLElement, pointerY: number): Element | null {
  const isBelow = (card: Element) => {
    const { top, height } = card.getBoundingClientRect();
    return card !== dragged && pointerY < top + height / 2;
  };
  return [...list.children].find(isBelow) ?? null;
}
