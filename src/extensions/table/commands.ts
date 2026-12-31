import type { CommandFn, EditorInstance } from '../../core/types';
import { addCell, appendParagraph, isEmptyCell, maxColSpan, maxRowSpan, setSpan, type Cell } from './cells';
import { cellAtOrAfter, isTableSize, mergeRegion, selectionGrid, splitTarget, type Grid } from './grid';
import { currentCell, focusCell, selectionInTable } from './selection';

function removeTable(table: HTMLTableElement) {
  const line = table.ownerDocument.createElement('p');
  line.append(table.ownerDocument.createElement('br'));
  table.replaceWith(line);
  getSelection()?.collapse(line, 0);
}

function insertTable(editor: EditorInstance, size: unknown = { rows: 2, columns: 2 }) {
  if (!isTableSize(size) || selectionInTable(editor) || !editor.getSelection()) return;
  const row = '<tr>' + '<td></td>'.repeat(size.columns) + '</tr>';
  editor.insertHTML('<table><tbody>' + row.repeat(size.rows) + '</tbody></table>');
  focusCell(currentCell(editor)?.table.rows[0]?.cells[0]);
}

export function addRow(layout: Grid, index: number, column = layout.selected.left) {
  const { rows, width, slots, selected } = layout;
  const anchor = rows[selected.top];
  const crossing = slots.filter(slot => slot.top < index && index < slot.bottom).sort((a, b) => a.left - b.left);
  if (crossing.some(slot => slot.bottom - slot.top === maxRowSpan)) return;
  const row = anchor.ownerDocument.createElement('tr');
  const header = anchor.parentElement?.localName === 'thead';
  let target: Cell | undefined;
  let x = 0;
  const fill = (until: number) => {
    for (; x < until; x++) {
      const cell = addCell(row, null, header);
      if (x === column) target = cell;
    }
  };
  for (const slot of crossing) {
    fill(slot.left);
    slot.cell.rowSpan = slot.bottom - slot.top + 1;
    x = slot.right;
  }
  fill(width);
  if (index === selected.top) anchor.before(row);
  else rows[index - 1].after(row);
  focusCell(target ?? row.cells[0]);
}

function addColumn(layout: Grid, index: number) {
  const { rows, slots, selected } = layout;
  const crossing: Cell[] = [];
  // Only a fully covered prefix can take a new cell at this index. Track where each rowspan starts and ends.
  const widthChanges = new Array<number>(rows.length + 1).fill(0);
  for (const slot of slots) {
    if (slot.left >= index) continue;
    const width = slot.right - slot.left;
    if (slot.right > index) {
      if (width === maxColSpan) return;
      crossing.push(slot.cell);
    } else {
      widthChanges[slot.top] += width;
      widthChanges[slot.bottom] -= width;
    }
  }
  for (const cell of crossing) cell.colSpan++;
  let target: Cell | undefined;
  let covered = 0;
  for (const [y, row] of rows.entries()) {
    covered += widthChanges[y];
    if (covered !== index) continue;
    const header = row.parentElement?.localName === 'thead' || row.cells[0]?.localName === 'th';
    const cell = addCell(row, cellAtOrAfter(layout, y, index), header);
    if (y === selected.top) target = cell;
  }
  focusCell(target);
}

// Use the original coordinates of the surviving neighbor, even when it spans several rows.
function focusAfterDelete({ slots, table }: Grid, y: number, x: number) {
  const target = slots.find(slot => slot.top <= y && y < slot.bottom && slot.left <= x && x < slot.right) ??
    slots.find(slot => slot.top === y && slot.cell.isConnected) ?? slots.find(slot => slot.cell.isConnected);
  if (target) focusCell(target.cell);
  else removeTable(table);
}

function removeColumn(layout: Grid) {
  const { slots, width, table, selected } = layout;
  if (width === 1) return removeTable(table);
  const index = selected.left;
  for (const slot of slots) {
    if (slot.right <= index || slot.left > index) continue;
    const size = slot.right - slot.left;
    if (size === 1) slot.cell.remove();
    else setSpan(slot.cell, 'colSpan', size - 1);
  }
  focusAfterDelete(layout, selected.top, index + 1 < width ? index + 1 : index - 1);
}

function removeRow(layout: Grid) {
  const { rows, table, slots, selected } = layout;
  if (rows.length === 1) return removeTable(table);
  const index = selected.top;
  for (const slot of slots) {
    if (slot.top > index || slot.bottom <= index || slot.bottom - slot.top === 1) continue;
    setSpan(slot.cell, 'rowSpan', slot.bottom - slot.top - 1);
    if (slot.top === index) rows[index + 1].insertBefore(slot.cell, cellAtOrAfter(layout, index + 1, slot.left));
  }
  rows[index].remove();
  focusAfterDelete(layout, index + 1 < rows.length ? index + 1 : index - 1, selected.left);
}

function mergeCells(editor: EditorInstance, size?: unknown) {
  const region = mergeRegion(editor, size);
  if (!region) return;
  const [first, ...rest] = region.cells;
  // Cells already contain blocks. Move them intact, including inline formatting and local images.
  if (isEmptyCell(first)) first.textContent = '';
  for (const cell of rest) {
    if (!isEmptyCell(cell)) {
      while (cell.firstChild) first.append(cell.firstChild);
    }
    cell.remove();
  }
  if (!first.firstChild) appendParagraph(first);
  setSpan(first, 'rowSpan', region.rowSpan);
  setSpan(first, 'colSpan', region.colSpan);
  focusCell(first);
}

function splitCell(editor: EditorInstance) {
  const layout = splitTarget(editor);
  if (!layout) return;
  const { rows, selected: { cell, top, bottom, left, right } } = layout;
  cell.removeAttribute('rowspan');
  cell.removeAttribute('colspan');
  for (let y = top; y < bottom; y++) {
    const before = cellAtOrAfter(layout, y, right);
    for (let x = left + Number(y === top); x < right; x++) addCell(rows[y], before, cell.localName === 'th');
  }
  focusCell(cell);
}

const edit = (run: (layout: Grid) => void) => (editor: EditorInstance) => {
  const layout = selectionGrid(editor);
  if (layout) run(layout);
};

export const commands: Record<string, CommandFn> = {
  insertTable,
  addRowBefore: edit(layout => addRow(layout, layout.selected.top)),
  addRowAfter: edit(layout => addRow(layout, layout.selected.bottom)),
  addColumnBefore: edit(layout => addColumn(layout, layout.selected.left)),
  addColumnAfter: edit(layout => addColumn(layout, layout.selected.right)),
  deleteRow: edit(removeRow),
  deleteColumn: edit(removeColumn),
  deleteTable: editor => {
    const context = currentCell(editor);
    if (context) removeTable(context.table);
  },
  mergeCells,
  splitCell,
};
