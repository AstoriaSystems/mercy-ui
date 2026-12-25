// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { clamp, isRightToLeft } from './dom.js';

export interface PlacementOptions {
  side?: 'top' | 'bottom';
  align?: 'start' | 'end';
  /** Distance to the anchor in pixels. */
  gap?: number;
}

type AnchorRect = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>;

const WINDOW_MARGIN = 8;

/** Scale of an element set by CSS `zoom`. */
export function getZoom(element: Element): number {
  return element.currentCSSZoom ?? 1;
}

/** Places a fixed element next to a rectangle and keeps it inside the window. */
export function placeNextTo(
  element: HTMLElement,
  anchor: AnchorRect,
  { side = 'bottom', align = 'start', gap = 4 }: PlacementOptions = {},
): void {
  // Rectangles use window pixels, the styles below use pixels of the scaled element.
  const zoom = getZoom(element);
  const width = element.offsetWidth * zoom;
  const height = element.offsetHeight * zoom;

  const alignLeft = (align === 'start') !== isRightToLeft(element);
  const left = alignLeft ? anchor.left : anchor.right - width;

  const below = anchor.bottom + gap;
  const above = anchor.top - gap - height;
  const fitsBelow = below + height <= innerHeight;
  const fitsAbove = above >= 0;
  const useBelow = side === 'bottom' ? fitsBelow || !fitsAbove : !fitsAbove;

  element.style.left = `${clampToWindow(left, width, innerWidth) / zoom}px`;
  element.style.top = `${clampToWindow(useBelow ? below : above, height, innerHeight) / zoom}px`;
}

function clampToWindow(position: number, size: number, windowSize: number): number {
  return clamp(position, WINDOW_MARGIN, Math.max(WINDOW_MARGIN, windowSize - size - WINDOW_MARGIN));
}
