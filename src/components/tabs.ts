// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { closestTarget, matchKey, queryAll } from '../utilities/dom.js';

export interface Tabs {
  pick(tab: HTMLElement, focus?: boolean): void;
}

/** Tab list. Each `[role="tab"]` names its panel in `aria-controls`. */
export function tabs(list: HTMLElement, onChange?: (tab: HTMLElement) => void): Tabs {
  const all = queryAll(list, '[role="tab"]');

  function pick(selected: HTMLElement, focus = false): void {
    for (const tab of all) {
      const isSelected = tab === selected;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute('aria-controls') ?? '');
      if (panel) panel.hidden = !isSelected;
    }
    if (focus) selected.focus({ preventScroll: true });
    onChange?.(selected);
  }

  list.addEventListener('click', (event) => {
    const tab = closestTarget(event, '[role="tab"]');
    if (tab) pick(tab);
  });

  list.addEventListener('keydown', (event) => {
    const index = all.indexOf(document.activeElement as HTMLElement);
    const next = matchKey(event, {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: -1,
    });
    if (next === undefined || index < 0) return;
    event.preventDefault();
    pick(all.at(next % all.length) as HTMLElement, true);
  });

  return { pick };
}
