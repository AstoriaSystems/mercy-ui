// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import { clamp, closestTarget, matchKey, query, queryAll } from '../utilities/dom.js';

const SELECTABLE_ROW = 'tr[aria-selected]';

export interface SelectableTable {
  select(row: HTMLTableRowElement, focus?: boolean): void;
  /** Visible rows that can be selected. */
  rows(): HTMLTableRowElement[];
}

/** Selects one row at a time. Arrow keys, Home and End move, Enter or a click selects. */
export function selectableTable(
  table: HTMLTableElement,
  onSelect?: (row: HTMLTableRowElement) => void,
): SelectableTable {
  const allRows = () => queryAll<HTMLTableRowElement>(table, `tbody ${SELECTABLE_ROW}`);
  const rows = () => allRows().filter((row) => !row.hidden);

  function select(selected: HTMLTableRowElement, focus = true): void {
    for (const row of allRows()) {
      row.setAttribute('aria-selected', String(row === selected));
      row.tabIndex = row === selected ? 0 : -1;
    }
    if (focus) selected?.focus();
    onSelect?.(selected);
  }

  table.addEventListener('click', (event) => {
    const row = closestTarget<HTMLTableRowElement>(event, SELECTABLE_ROW);
    if (row) select(row);
  });

  table.addEventListener('keydown', (event) => {
    const current = closestTarget<HTMLTableRowElement>(event, SELECTABLE_ROW);
    const visible = rows();
    const index = current ? visible.indexOf(current) : -1;
    if (index < 0) return;

    const last = visible.length - 1;
    const next = matchKey(event, {
      ArrowDown: index + 1,
      ArrowUp: index - 1,
      Home: 0,
      End: last,
      Enter: index,
    });
    if (next === undefined) return;
    event.preventDefault();
    select(visible[clamp(next, 0, last)]);
  });

  return { select, rows };
}

/** Collapses the `tbody` named in `aria-controls` of an `.mc-table__toggle` button. */
export function groupTable(table: HTMLTableElement): void {
  table.addEventListener('click', (event) => {
    const toggle = closestTarget(event, '.mc-table__toggle');
    if (!toggle) return;
    const expanded = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(expanded));
    const body = document.getElementById(toggle.getAttribute('aria-controls') ?? '');
    if (body) body.hidden = !expanded;
  });
}

/**
 * Sorts by the column whose `.mc-table__sort` button is clicked.
 * Cells can provide a separate sort value in `data-value`.
 */
export function sortableTable(table: HTMLTableElement, locale?: string): void {
  const collator = new Intl.Collator(locale, { numeric: true });
  const head = query(table, 'thead');

  head.addEventListener('click', (event) => {
    const header = closestTarget(event, '.mc-table__sort')?.closest('th');
    if (!header) return;

    const ascending = header.getAttribute('aria-sort') !== 'ascending';
    for (const other of queryAll(head, '[aria-sort]')) other.setAttribute('aria-sort', 'none');
    header.setAttribute('aria-sort', ascending ? 'ascending' : 'descending');

    const sortValue = (row: HTMLTableRowElement): string => {
      const cell = row.cells[header.cellIndex];
      return cell.dataset.value ?? cell.textContent?.trim() ?? '';
    };
    const direction = ascending ? 1 : -1;
    const body = table.tBodies[0];
    body.append(
      ...[...body.rows].sort((a, b) => direction * collator.compare(sortValue(a), sortValue(b))),
    );
  });
}

/** Checkbox column. The checkbox in the table head selects all visible rows. */
export function selectRows(
  table: HTMLTableElement,
  onChange?: (rows: HTMLTableRowElement[]) => void,
): { clear(): void } {
  const selectAll = query<HTMLInputElement>(table, 'thead input[type="checkbox"]');
  const rowOf = (checkbox: HTMLInputElement) => checkbox.closest('tr') as HTMLTableRowElement;
  const checkboxes = () =>
    queryAll<HTMLInputElement>(table.tBodies[0], 'td:first-child input[type="checkbox"]').filter(
      (checkbox) => !rowOf(checkbox).hidden,
    );

  function setAll(checked: boolean): void {
    for (const checkbox of checkboxes()) checkbox.checked = checked;
  }

  function update(): void {
    const all = checkboxes();
    const checked = all.filter((checkbox) => checkbox.checked);
    selectAll.checked = checked.length > 0 && checked.length === all.length;
    selectAll.indeterminate = checked.length > 0 && !selectAll.checked;
    onChange?.(checked.map(rowOf));
  }

  table.addEventListener('change', (event) => {
    if (event.target === selectAll) setAll(selectAll.checked);
    if (event.target instanceof HTMLInputElement && event.target.type === 'checkbox') update();
  });

  return {
    clear() {
      setAll(false);
      update();
    },
  };
}
