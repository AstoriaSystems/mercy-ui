// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { clamp, isRightToLeft, matchKey, query, queryAll } from '../utilities/dom.js';

const KEYBOARD_STEP = 5;
/** Distance to the end in pixels that still counts as "at the end". */
const END_TOLERANCE = 24;

export interface CarouselOptions {
  /** Text between position and total, for example "of". */
  of?: string;
}

/** Scrolling track with buttons for back and forward. */
export function carousel(element: HTMLElement, { of = '/' }: CarouselOptions = {}): void {
  const track = query(element, '.mc-carousel__track');
  const [back, forward] = queryAll<HTMLButtonElement>(element, '.mc-carousel__foot button');
  const status = element.querySelector('.mc-carousel__foot [aria-live]');
  const slides = [...track.children] as HTMLElement[];

  // scrollLeft is negative in right-to-left layouts.
  const position = () => Math.abs(track.scrollLeft);
  const slideWidth = () =>
    slides[0].offsetWidth + (parseFloat(getComputedStyle(track).columnGap) || 0);

  function scroll(step: 1 | -1): void {
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({
      left: step * slideWidth() * (isRightToLeft(track) ? -1 : 1),
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  }

  function update(): void {
    const isAtEnd = position() + track.clientWidth >= track.scrollWidth - 2;
    back.disabled = position() < 2;
    forward.disabled = isAtEnd;
    if (!status) return;
    const current = isAtEnd ? slides.length : Math.round(position() / slideWidth()) + 1;
    status.textContent = `${current} ${of} ${slides.length}`;
  }

  back.addEventListener('click', () => scroll(-1));
  forward.addEventListener('click', () => scroll(1));
  track.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(track);
}

export interface ResizableOptions {
  /** Smallest size of the first area in percent. */
  min?: number;
  max?: number;
  onChange?: (size: number) => void;
}

/** Two areas with a `[role="separator"]` between them. */
export function resizable(
  element: HTMLElement,
  { min = 20, max = 80, onChange }: ResizableOptions = {},
): void {
  const separator = query(element, '[role="separator"]');

  function setSize(value: number): void {
    const size = Math.round(clamp(value, min, max));
    element.style.setProperty('--size', String(size));
    separator.setAttribute('aria-valuenow', String(size));
    onChange?.(size);
  }

  separator.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    separator.setPointerCapture(event.pointerId);
    separator.focus();
  });

  separator.addEventListener('pointermove', (event) => {
    if (!separator.hasPointerCapture(event.pointerId)) return;
    const { left, width } = element.getBoundingClientRect();
    const share = ((event.clientX - left) / width) * 100;
    setSize(isRightToLeft(element) ? 100 - share : share);
  });

  separator.addEventListener('keydown', (event) => {
    const size = Number(separator.getAttribute('aria-valuenow'));
    const step = isRightToLeft(element) ? -KEYBOARD_STEP : KEYBOARD_STEP;
    const next = matchKey(event, {
      ArrowLeft: size - step,
      ArrowRight: size + step,
      Home: min,
      End: max,
    });
    if (next === undefined) return;
    event.preventDefault();
    setSize(next);
  });
}

/** Keeps a message list at the end while content arrives, unless the reader has scrolled up. */
export function followEnd(element: HTMLElement): void {
  let isAtEnd = true;

  const scrollToEnd = () => {
    if (isAtEnd) element.scrollTop = element.scrollHeight;
  };

  element.addEventListener(
    'scroll',
    () => {
      const distance = element.scrollHeight - element.scrollTop - element.clientHeight;
      isAtEnd = distance < END_TOLERANCE;
    },
    { passive: true },
  );
  new MutationObserver(scrollToEnd).observe(element, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  new ResizeObserver(scrollToEnd).observe(element);
}
