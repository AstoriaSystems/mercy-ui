// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

export type Theme = 'light' | 'soft' | 'warm' | 'dim' | 'dark' | 'system';

export interface Appearance {
  theme?: Theme;
  accent?: 'default' | 'blue' | 'violet' | 'graphite';
  radius?: 'default' | 'none' | 'round';
  density?: 'compact' | 'comfortable';
  /** Size of the whole interface in percent. */
  scale?: 100 | 110 | 120 | 130 | '100' | '110' | '120' | '130';
}

/** These values are the defaults of the stylesheet and need no attribute. */
const DEFAULT_VALUES = new Set(['system', 'default', 'compact', '100']);

/** Sets the theme. `'system'` follows the operating system. */
export function setTheme(theme: Theme, root: Element = document.documentElement): void {
  setAppearance({ theme }, root);
}

/** Sets the given `data-mc-*` attributes. Use the same root element for all of them. */
export function setAppearance(
  appearance: Appearance,
  root: Element = document.documentElement,
): void {
  for (const [name, value] of Object.entries(appearance)) {
    const attribute = `data-mc-${name}`;
    if (DEFAULT_VALUES.has(String(value))) root.removeAttribute(attribute);
    else root.setAttribute(attribute, String(value));
  }
}
