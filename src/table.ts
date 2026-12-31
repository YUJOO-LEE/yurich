import type { Schema } from './core/schema';
import type { BlockSpec, EditorInstance, Extension } from './core/types';

export type TableSize = { rows: number; columns: number };

// HTML clamps spans to these values.
const maxRowSpan = 65534;
const maxColSpan = 1000;

type Cell = HTMLTableCellElement;
type Slot = { cell: Cell; top: number; left: number; bottom: number; right: number };

function cellAt(node: Node | null) {
  return (node instanceof Element ? node : node?.parentElement)?.closest<Cell>('td,th');
}

function acrossCells(range: Range) {
  const first = cellAt(range.startContainer);
  const last = cellAt(range.endContainer);
  if (!first || !last || first === last) return;
  const table = first.closest('table');
  if (table && table === last.closest('table')) return { first, last };
}

// Native ranges follow DOM order, which can differ from table.rows for a footer.
function selectTail(range: Range, first: Cell, last: Cell) {
  const tail = new Range();
  tail.setStart(last, 0);
  tail.setEnd(range.endContainer, range.endOffset);
  const middle: Cell[] = [];
  if (first.nextElementSibling !== last) {
    const table = first.closest('table');
    const parent = range.commonAncestorContainer;
    if (parent instanceof Element) {
      for (const cell of parent.querySelectorAll<Cell>('td,th')) {
        if (cell === last) break;
        if (cell !== first && range.intersectsNode(cell) && cell.closest('table') === table) middle.push(cell);
      }
    }
  }
  return {
    separators: middle.length + 1,
    clear() {
      for (const cell of middle) {
        cell.textContent = '';
        paragraph(cell);
      }
      tail.deleteContents();
    },
  };
}

function prepareCells(range: Range) {
  if (range.collapsed) return;
  const cells = acrossCells(range);
  if (!cells) return;
  const { first, last } = cells;
  const tail = selectTail(range, first, last);
  const head = new Range();
  head.setStart(range.startContainer, range.startOffset);
  head.setEnd(first, first.childNodes.length);
  return {
    first,
    separators: tail.separators,
    clear() {
      range.collapse(true);
      head.deleteContents();
      tail.clear();
    },
  };
}

// Firefox represents a dragged rectangle as one range around each selected cell.
function wholeCell(range: Range) {
  const { startContainer: row, startOffset, endContainer, endOffset } = range;
  if (!(row instanceof HTMLTableRowElement) || row !== endContainer || endOffset !== startOffset + 1) return;
  const cell = row.childNodes[startOffset];
  if (cell instanceof HTMLTableCellElement) return cell;
}

function anchorCell(selection: Selection) {
  return selection.rangeCount > 1 || selection.anchorNode instanceof HTMLTableRowElement
    ? wholeCell(selection.getRangeAt(0)) : cellAt(selection.anchorNode);
}

function current(editor: EditorInstance) {
  const selection = getSelection();
  if (!selection?.rangeCount || !editor.el?.contains(selection.focusNode)) return;
  const cell = anchorCell(selection);
  const row = cell?.parentElement;
  if (!cell || !(row instanceof HTMLTableRowElement)) return;
  const table = row.closest('table');
  if (!table || table.closest('[role=textbox]') !== editor.el) return;
  let selectedCells: Set<Cell> | undefined;
  if (selection.rangeCount > 1) {
    selectedCells = new Set([cell]);
    for (let i = 1; i < selection.rangeCount; i++) {
      const next = wholeCell(selection.getRangeAt(i));
      if (!next || next.closest('table') !== table || selectedCells.has(next)) return;
      selectedCells.add(next);
    }
  }
  return { cell, row, table, selectedCells };
}

function paragraph(cell: Cell) {
  const p = cell.ownerDocument.createElement('p');
  p.append(cell.ownerDocument.createElement('br'));
  cell.append(p);
}

// A zero rowspan covers the remaining rows of this section. Paste truncation can shorten it.
function rowSpan(cell: Cell) {
  const value = cell.rowSpan;
  if (value === 1) return value;
  const row = cell.parentElement;
  const group = row?.parentElement;
  return row instanceof HTMLTableRowElement && group instanceof HTMLTableSectionElement
    ? Math.min(value || maxRowSpan, group.rows.length - row.sectionRowIndex) : value;
}

function normalizeCell(cell: Element, schema: Schema) {
  if (!(cell instanceof HTMLTableCellElement)) return;
  const height = rowSpan(cell);
  if (height !== cell.rowSpan) span(cell, 'rowSpan', height);
  const first = cell.firstChild;
  if (!first) return paragraph(cell);
  if (first instanceof HTMLParagraphElement && !first.nextSibling) {
    if (!first.firstChild) first.append(cell.ownerDocument.createElement('br'));
    return;
  }
  let line: HTMLElement | undefined;
  for (const node of [...cell.childNodes]) {
    if (node instanceof Element && schema.blocks.has(node.localName)) {
      line = undefined;
    } else if (!line && node instanceof Text && !node.data.trim() &&
        cell.firstElementChild && schema.blocks.has(cell.firstElementChild.localName)) {
      node.remove();
    } else {
      if (!line) {
        line = cell.ownerDocument.createElement('p');
        cell.insertBefore(line, node);
      }
      line.append(node);
    }
  }
}

const readCell: BlockSpec['read'] = (source, target, schema) => {
  if (!(source instanceof HTMLTableCellElement)) return;
  for (const key of ['rowSpan', 'colSpan'] as const) {
    const value = key === 'rowSpan' ? rowSpan(source) : source.colSpan;
    if (value <= 1) continue;
    if (target instanceof HTMLTableCellElement) target[key] = value;
    else if (!(target instanceof HTMLElement)) target.attrs = { ...target.attrs, [key]: value };
  }
  if (target instanceof HTMLElement) normalizeCell(target, schema);
};

const cleanStructure: BlockSpec['read'] = (_, target) => {
  if (!(target instanceof HTMLElement)) return;
  for (const node of [...target.childNodes]) {
    if (node instanceof Text && !node.data.trim()) node.remove();
  }
};

// One slot per actual cell. A pasted rowspan or colspan never allocates a rectangular array.
function grid(table: HTMLTableElement) {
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

function selectionGrid(editor: EditorInstance) {
  const context = current(editor);
  if (!context) return;
  const layout = grid(context.table);
  const selected = layout?.slots.find(slot => slot.cell === context.cell);
  if (layout && selected) return { ...layout, selected, selectedCells: context.selectedCells };
}

function adjacentCell(cell: Cell, row: HTMLTableRowElement, table: HTMLTableElement, back: boolean) {
  const sibling = back ? cell.previousElementSibling : cell.nextElementSibling;
  if (sibling instanceof HTMLTableCellElement) return sibling;
  const step = back ? -1 : 1;
  for (let i = row.rowIndex + step; table.rows[i]; i += step) {
    const cells = table.rows[i].cells;
    if (cells.length) return cells[back ? cells.length - 1 : 0];
  }
}

function focus(cell?: Cell) {
  if (!cell) return;
  const line = cell.firstElementChild ?? cell;
  const first = line.firstChild;
  getSelection()?.collapse(first instanceof Text ? first : line, 0);
}

// A trailing section or row can be empty when a merged cell covers it.
function focusEnd(table: Node, collapse: (node: Node, beforeBreak?: boolean) => void) {
  if (!(table instanceof HTMLTableElement)) return collapse(table);
  const cells = table.querySelectorAll('td,th');
  const cell = cells[cells.length - 1];
  if (!cell) return;
  const block = cell.lastChild ?? cell;
  let last = block;
  while (last.lastChild) last = last.lastChild;
  const placeholder = last.nodeName === 'BR' &&
    (!last.previousSibling || last.previousSibling.nodeName === 'BR' || last.previousSibling.nodeName === 'INPUT');
  collapse(block, placeholder);
}

function span(cell: Cell, name: 'rowSpan' | 'colSpan', value: number) {
  if (value > 1) cell[name] = value;
  else cell.removeAttribute(name.toLowerCase());
}

function addCell(row: HTMLTableRowElement, before: Cell | null = null, header = false) {
  const cell = row.ownerDocument.createElement(header ? 'th' : 'td');
  paragraph(cell);
  row.insertBefore(cell, before);
  return cell;
}

function removeTable(table: HTMLTableElement) {
  const line = table.ownerDocument.createElement('p');
  line.append(table.ownerDocument.createElement('br'));
  table.replaceWith(line);
  getSelection()?.collapse(line, 0);
}

function dimensions(value: unknown): value is TableSize {
  return !!value && typeof value === 'object' && 'rows' in value && 'columns' in value &&
    typeof value.rows === 'number' && Number.isInteger(value.rows) && value.rows > 0 && value.rows <= maxRowSpan &&
    typeof value.columns === 'number' && Number.isInteger(value.columns) && value.columns > 0 && value.columns <= maxColSpan;
}

function insertTable(editor: EditorInstance, size: unknown = { rows: 2, columns: 2 }) {
  if (!dimensions(size) || current(editor)) return;
  const root = editor.el!;
  if (!editor.getSelection()) {
    root.focus();
    getSelection()?.collapse(root, root.childNodes.length);
  }
  const row = '<tr>' + '<td></td>'.repeat(size.columns) + '</tr>';
  editor.insertHTML('<table><tbody>' + row.repeat(size.rows) + '</tbody></table>');
  const inserted = current(editor);
  focus(inserted?.table.rows[0]?.cells[0]);
}

type Grid = NonNullable<ReturnType<typeof selectionGrid>>;

function rowBefore({ byRow }: Grid, row: number, column: number) {
  return byRow[row].find(slot => slot.left >= column)?.cell ?? null;
}

function addRow(layout: Grid, index: number, column = layout.selected.left) {
  const { rows, width, slots, selected } = layout;
  const anchor = rows[selected.top];
  const header = anchor.parentElement?.localName === 'thead';
  const crossing = slots.filter(slot => slot.top < index && index < slot.bottom).sort((a, b) => a.left - b.left);
  if (crossing.some(slot => slot.bottom - slot.top === maxRowSpan)) return;
  const row = anchor.ownerDocument.createElement('tr');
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
  focus(target ?? row.cells[0]);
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
    const cell = addCell(row, rowBefore(layout, y, index), header);
    if (y === selected.top) target = cell;
  }
  focus(target);
}

// Use the original coordinates of the surviving neighbor, even when it spans several rows.
function focusAfterDelete({ slots, table }: Grid, y: number, x: number) {
  const target = slots.find(slot => slot.top <= y && y < slot.bottom && slot.left <= x && x < slot.right) ??
    slots.find(slot => slot.top === y && slot.cell.isConnected) ?? slots.find(slot => slot.cell.isConnected);
  if (target) focus(target.cell);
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
    else span(slot.cell, 'colSpan', size - 1);
  }
  focusAfterDelete(layout, selected.top, index + 1 < width ? index + 1 : index - 1);
}

function removeRow(layout: Grid) {
  const { rows, table, slots, selected } = layout;
  if (rows.length === 1) return removeTable(table);
  const index = selected.top;
  for (const slot of slots) {
    if (slot.top > index || slot.bottom <= index || slot.bottom - slot.top === 1) continue;
    span(slot.cell, 'rowSpan', slot.bottom - slot.top - 1);
    if (slot.top === index) rows[index + 1].insertBefore(slot.cell, rowBefore(layout, index + 1, slot.left));
  }
  rows[index].remove();
  focusAfterDelete(layout, index + 1 < rows.length ? index + 1 : index - 1, selected.left);
}

function emptyCell(cell: Cell) {
  const line = cell.firstElementChild;
  return cell.childNodes.length === 1 && line?.localName === 'p' &&
    (!line.firstChild || (line.childNodes.length === 1 && line.firstChild.nodeName === 'BR'));
}

function mergeRegion(editor: EditorInstance, size?: unknown) {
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
    if (!dimensions(size)) return;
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

function mergeCells(editor: EditorInstance, size?: unknown) {
  const region = mergeRegion(editor, size);
  if (!region) return;
  const [first, ...rest] = region.cells;
  // Cells already contain blocks. Move them intact, including inline formatting and local images.
  if (emptyCell(first)) first.textContent = '';
  for (const cell of rest) {
    if (!emptyCell(cell)) {
      while (cell.firstChild) first.append(cell.firstChild);
    }
    cell.remove();
  }
  if (!first.firstChild) paragraph(first);
  span(first, 'rowSpan', region.rowSpan);
  span(first, 'colSpan', region.colSpan);
  focus(first);
}

function splitTarget(editor: EditorInstance) {
  const selection = getSelection();
  if (selection?.rangeCount !== 1) return;
  const cell = anchorCell(selection);
  if (!cell || (cell.rowSpan === 1 && cell.colSpan === 1)) return;
  if (selection.anchorNode !== selection.focusNode && cell !== cellAt(selection.focusNode)) return;
  return selectionGrid(editor);
}

function splitCell(editor: EditorInstance) {
  const layout = splitTarget(editor);
  if (!layout) return;
  const { rows, selected: { cell, top, bottom, left, right } } = layout;
  cell.removeAttribute('rowspan');
  cell.removeAttribute('colspan');
  for (let y = top; y < bottom; y++) {
    const before = rowBefore(layout, y, right);
    for (let x = left + Number(y === top); x < right; x++) addCell(rows[y], before, cell.localName === 'th');
  }
  focus(cell);
}

const edit = (run: (layout: Grid) => void) => (editor: EditorInstance) => {
  const layout = selectionGrid(editor);
  if (layout) run(layout);
};

const bound = new WeakSet<HTMLElement>();
export const Table: Extension = {
  name: 'table',
  ownSelection: true,
  blocks: [
    { tag: 'table', type: 'table', structure: true, read: cleanStructure, table: { prepareCells, grid, focusEnd } },
    { tag: 'tbody', type: 'tableBody', structure: true, read: cleanStructure },
    { tag: 'thead', type: 'tableHead', structure: true, read: cleanStructure },
    { tag: 'tfoot', type: 'tableFoot', structure: true, read: cleanStructure },
    { tag: 'tr', type: 'tableRow', structure: true, read: cleanStructure },
    { tag: 'td', type: 'tableCell', structure: true, read: readCell, normalize: normalizeCell },
    { tag: 'th', type: 'tableHeader', structure: true, read: readCell, normalize: normalizeCell },
  ],
  commands: {
    insertTable,
    addRowBefore: edit(layout => addRow(layout, layout.selected.top)),
    addRowAfter: edit(layout => addRow(layout, layout.selected.bottom)),
    addColumnBefore: edit(layout => addColumn(layout, layout.selected.left)),
    addColumnAfter: edit(layout => addColumn(layout, layout.selected.right)),
    deleteRow: edit(removeRow),
    deleteColumn: edit(removeColumn),
    deleteTable: editor => {
      const context = current(editor);
      if (context) removeTable(context.table);
    },
    mergeCells,
    splitCell,
  },
  isActive(editor, command) {
    if (command === 'mergeCells') return editor.isEditable && !!mergeRegion(editor);
    if (command === 'splitCell') return editor.isEditable && !!splitTarget(editor);
    return !!current(editor);
  },
  bind(editor, _, typing, schema) {
    const root = editor.el!;
    if (bound.has(root)) return;
    bound.add(root);
    // Native IME replacement cannot be cancelled. Limit the live selection to one cell
    // and clear the remaining selected text only after the IME commits.
    let composition: { first: Cell; last: Cell; tail: ReturnType<typeof selectTail> } | undefined;
    root.addEventListener('compositionstart', () => {
      const selection = getSelection();
      if (!editor.isEditable || !schema.blocks.has('table') || !selection?.rangeCount) return;
      const range = selection.getRangeAt(0);
      if (range.collapsed) return;
      const cells = acrossCells(range);
      if (!cells) return;
      composition = { ...cells, tail: selectTail(range, cells.first, cells.last) };
      range.setEnd(cells.first, cells.first.childNodes.length);
    }, true);
    root.addEventListener('compositionend', event => {
      if (composition && event.data && root.contains(composition.first) && root.contains(composition.last)) {
        composition.tail.clear();
      }
      composition = undefined;
    }, true);
    root.addEventListener('beforeinput', event => {
      if (event.defaultPrevented || !event.cancelable || event.isComposing || typing.composing ||
          !editor.isEditable || !schema.blocks.has('table')) return;
      const selection = getSelection();
      if (!selection?.rangeCount) return;
      const range = selection.getRangeAt(0);
      if (range.collapsed || !acrossCells(range)) return;
      if (event.inputType === 'insertText' || event.inputType.startsWith('delete') ||
          event.inputType === 'insertParagraph' || event.inputType === 'insertLineBreak') {
        event.preventDefault();
        editor.replaceSelection(event.data ?? (event.inputType.startsWith('insert') ? '\n' : ''));
      }
    }, true);
    root.addEventListener('keydown', event => {
      if (event.key !== 'Tab' || event.defaultPrevented || event.isComposing || typing.composing ||
          !editor.isEditable || event.altKey || event.ctrlKey || event.metaKey || !schema.blocks.has('table')) return;
      const context = current(editor);
      if (!context) return;
      const { cell, row, table } = context;
      const target = adjacentCell(cell, row, table, event.shiftKey);
      if (target) {
        event.preventDefault();
        focus(target);
      } else if (!event.shiftKey) {
        const layout = selectionGrid(editor);
        if (!layout) return;
        event.preventDefault();
        editor.change(() => addRow(layout, layout.rows.length, 0));
      }
    });
  },
};
