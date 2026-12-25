// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { queryAll } from './dom.js';

/** Options that are highlighted with `aria-activedescendant` while the focus stays in the input. */
export class ActiveOptions {
  readonly options: HTMLElement[];
  active: HTMLElement | null = null;

  constructor(
    root: ParentNode,
    private readonly input: HTMLInputElement,
  ) {
    this.options = queryAll(root, '[role="option"]');
  }

  get visible(): HTMLElement[] {
    return this.options.filter((option) => !option.hidden);
  }

  activate(active: HTMLElement | null): void {
    this.active = active;
    for (const option of this.options) {
      option.setAttribute('aria-selected', String(option === active));
    }
    if (active) {
      this.input.setAttribute('aria-activedescendant', active.id);
      active.scrollIntoView({ block: 'nearest' });
    } else {
      this.input.removeAttribute('aria-activedescendant');
    }
  }

  /** Moves the highlight and continues at the other end of the list. */
  move(step: 1 | -1): void {
    const visible = this.visible;
    if (!visible.length) return;
    const index = this.active ? visible.indexOf(this.active) : step > 0 ? -1 : 0;
    this.activate(visible[(index + step + visible.length) % visible.length]);
  }
}
