import type { EditorInstance } from '../core/types';
import type { TableSize } from '../table';
import { maxRowSpan, maxColSpan, type Cell } from './cells';
import { acrossCells, anchorCell, cellAt, currentCell } from './selection';

export function isTableSize(value: unknown): value is TableSize {
  return !!value && typeof value === 'object' && 'rows' in value && 'columns' in value &&
    typeof value.rows === 'number' && Number.isInteger(value.rows) && value.rows > 0 && value.rows <= maxRowSpan &&
    typeof value.columns === 'number' && Number.isInteger(value.columns) && value.columns > 0 && value.columns <= maxColSpan;
}

type Slot = { cell: Cell; top: number; left: number; bottom: number; right: number };

// One slot per actual cell. A pasted rowspan or colspan never allocates a rectangular array.
export function grid(table: HTMLTableElement) {
  const rows = [...table.rows];
  const slots: Slot[] = [];
  const byRow: Slot[][] = [];
  let active: Slot[] = [];
  let width = 0;
  let end = 0;
  for (const [top, row] of rows.entries()) {
    const section = row.parentElement;
    if (top === end) end = section instanceof HTMLTableSectionElement ? top + section.rows.length : rows.length;
    const rowSlots: Slot[] = [];
    byRow.push(rowSlots);
    if (!row.cells.length) continue;
    if (active.length) active = active.filter(slot => slot.bottom > top);
    let left = 0;
    const next: Slot[] = [];
    let index = 0;
    for (const cell of row.cells) {
      while (index < active.length && active[index].left <= left) left = active[index++].right;
      const right = left + cell.colSpan;
      if (index < active.length && right > active[index].left) return;
      const bottom = Math.min(end, top + cell.rowSpan);
      const slot = { cell, top, left, bottom, right };
      if (bottom > top + 1) next.push(slot);
      slots.push(slot);
      rowSlots.push(slot);
      width = Math.max(width, right);
      left = right;
    }
    if (next.length) active = active.concat(next).sort((a, b) => a.left - b.left);
  }
  return { table, rows, slots, byRow, width };
}

export function selectionGrid(editor: EditorInstance) {
  const context = currentCell(editor);
  if (!context) return;
  const layout = grid(context.table);
  const selected = layout?.slots.find(slot => slot.cell === context.cell);
  if (layout && selected) return { ...layout, selected, selectedCells: context.selectedCells };
}

export type Grid = NonNullable<ReturnType<typeof selectionGrid>>;

export function cellAtOrAfter({ byRow }: Grid, row: number, column: number) {
  return byRow[row].find(slot => slot.left >= column)?.cell ?? null;
}

export function mergeRegion(editor: EditorInstance, size?: unknown) {
  const selection = getSelection();
  if (!selection?.rangeCount) return;
  const range = selection.getRangeAt(0);
  if (size === undefined && selection.rangeCount === 1 && (range.collapsed || !acrossCells(range))) return;
  const layout = selectionGrid(editor);
  if (!layout) return;
  const { rows, slots, selected, selectedCells } = layout;
  let { top, left, bottom, right } = selected;
  if (size === undefined) {
    const last = cellAt(selection.focusNode);
    for (const slot of slots) {
      if (selectedCells ? !selectedCells.has(slot.cell) : slot.cell !== last) continue;
      top = Math.min(top, slot.top);
      left = Math.min(left, slot.left);
      bottom = Math.max(bottom, slot.bottom);
      right = Math.max(right, slot.right);
      if (!selectedCells) break;
    }
  } else {
    if (!isTableSize(size)) return;
    bottom = top + size.rows;
    right = left + size.columns;
  }

  // A native span cannot cross a row group or include part of another merged cell.
  if (bottom > rows.length || right > layout.width || rows[top].parentNode !== rows[bottom - 1].parentNode ||
      bottom - top > maxRowSpan || right - left > maxColSpan) return;
  const cells: Cell[] = [];
  let area = 0;
  for (const slot of slots) {
    if (slot.right <= left || slot.left >= right || slot.bottom <= top || slot.top >= bottom) continue;
    if (selectedCells && !selectedCells.has(slot.cell)) return;
    if (slot.top < top || slot.left < left || slot.bottom > bottom || slot.right > right) return;
    area += (slot.bottom - slot.top) * (slot.right - slot.left);
    cells.push(slot.cell);
  }
  if (selectedCells && selectedCells.size !== cells.length) return;
  if (cells.length < 2 || area !== (bottom - top) * (right - left)) return;
  return { cells, rowSpan: bottom - top, colSpan: right - left };
}

export function splitTarget(editor: EditorInstance) {
  const selection = getSelection();
  if (selection?.rangeCount !== 1) return;
  const cell = anchorCell(selection);
  if (!cell || (cell.rowSpan === 1 && cell.colSpan === 1)) return;
  if (selection.anchorNode !== selection.focusNode && cell !== cellAt(selection.focusNode)) return;
  return selectionGrid(editor);
}
