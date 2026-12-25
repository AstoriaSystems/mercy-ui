// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

/** Returns the first match and fails with a clear message if the markup is incomplete. */
export function query<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Mercy UI: no element matches "${selector}".`);
  return element;
}

export function queryAll<T extends Element = HTMLElement>(root: ParentNode, selector: string): T[] {
  return [...root.querySelectorAll<T>(selector)];
}

/** Closest ancestor of the event target, including the target itself. */
export function closestTarget<T extends Element = HTMLElement>(
  event: Event,
  selector: string,
): T | null {
  return event.target instanceof Element ? event.target.closest<T>(selector) : null;
}

export function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  properties: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const element = Object.assign(document.createElement(tag), properties);
  element.append(...children);
  return element;
}

export function isRightToLeft(element: Element): boolean {
  return getComputedStyle(element).direction === 'rtl';
}

/** Looks up the value for the pressed key. */
export function matchKey<T>(event: KeyboardEvent, values: Record<string, T>): T | undefined {
  return Object.hasOwn(values, event.key) ? values[event.key] : undefined;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Notifies listeners after a value was changed by script. */
export function dispatchValueEvents(input: HTMLInputElement): void {
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}
