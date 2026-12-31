import type { EditorInstance, Extension } from './core/types';
import {
  addCell, appendParagraph, cleanStructure, isEmptyCell, maxColSpan, maxRowSpan, normalizeCell, readCell, setSpan, type Cell,
} from './table/cells';
import { cellAtOrAfter, grid, isTableSize, mergeRegion, selectionGrid, splitTarget, type Grid } from './table/grid';
import { adjacentCell, cellAt, cellRange, currentCell, focusCell, focusEnd, inputRange, prepareCells, selectionInTable } from './table/selection';

export type TableSize = { rows: number; columns: number };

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

function addRow(layout: Grid, index: number, column = layout.selected.left) {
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

const bound = new WeakSet<HTMLElement>();
export const Table: Extension = {
  name: 'table',
  ownSelection: true,
  blocks: [
    { tag: 'table', type: 'table', structure: true, read: cleanStructure, table: { cellAt, inputRange, prepareCells, grid, focusEnd } },
    { tag: 'caption', type: 'tableCaption', structure: true, read: readCell, normalize: normalizeCell },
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
      const context = currentCell(editor);
      if (context) removeTable(context.table);
    },
    mergeCells,
    splitCell,
  },
  buttonState(editor, command, value) {
    if (!editor) return { disabled: true };
    if (command === 'insertTable') return { disabled: selectionInTable(editor) || (value !== undefined && !isTableSize(value)) };
    return { disabled: !editor.isActive(command, value) };
  },
  isActive(editor, command, value) {
    if (command === 'mergeCells') return editor.isEditable && !!mergeRegion(editor, value);
    if (command === 'splitCell') return editor.isEditable && !!splitTarget(editor);
    return !!currentCell(editor);
  },
  bind(editor, _, typing, schema) {
    const root = editor.el!;
    if (bound.has(root)) return;
    bound.add(root);
    // Native IME replacement cannot be cancelled. Defer the rest until it commits.
    let commit: (() => void) | undefined;
    root.addEventListener('compositionstart', () => {
      commit = undefined;
      const selection = getSelection();
      if (!editor.isEditable || !schema.blocks.has('table') || !selection?.rangeCount) return;
      const range = selection.getRangeAt(0);
      if (root.contains(range.commonAncestorContainer)) commit = prepareCells(range)?.compose?.(root);
    }, true);
    root.addEventListener('compositionend', event => {
      if (typing.composing && event.data && schema.blocks.has('table')) commit?.();
      commit = undefined;
    }, true);
    root.addEventListener('beforeinput', event => {
      const selection = getSelection();
      if (!selection?.rangeCount) return;
      const range = selection.getRangeAt(0);
      if (range.collapsed) {
        if (!event.inputType.startsWith('delete')) return;
        const { startContainer: node, startOffset } = range;
        if (node instanceof Text && startOffset && startOffset < node.length) return;
        const target = event.getTargetRanges()[0];
        if (!target || target.startContainer === target.endContainer) return;
        const { startContainer, endContainer } = target;
        if (!(startContainer instanceof HTMLTableElement || endContainer instanceof HTMLTableElement) &&
            cellAt(startContainer) === cellAt(endContainer)) return;
      } else if (!cellRange(range)) return;
      if (event.defaultPrevented || !event.cancelable || event.isComposing || typing.composing ||
          !editor.isEditable || !schema.blocks.has('table') || !root.contains(range.commonAncestorContainer)) return;
      if (event.inputType === 'insertText' || event.inputType.startsWith('delete') ||
          event.inputType === 'insertParagraph' || event.inputType === 'insertLineBreak') {
        event.preventDefault();
        if (!range.collapsed) editor.replaceSelection(event.data ?? (event.inputType.startsWith('insert') ? '\n' : ''));
      }
    });
    root.addEventListener('keydown', event => {
      if ((event.key !== 'Tab' && event.key !== 'Backspace') || event.defaultPrevented || event.isComposing || typing.composing ||
          !editor.isEditable || event.altKey || event.ctrlKey || event.metaKey || !schema.blocks.has('table')) return;
      // WebKit skips beforeinput at the beginning of a cell.
      if (event.key === 'Backspace') {
        const selection = getSelection();
        if (!event.cancelable || selection?.rangeCount !== 1 || selection.anchorOffset) return;
        const range = selection.getRangeAt(0);
        if (range.collapsed && root.contains(range.startContainer) && cellAt(range.startContainer)) {
          typing.liftBlock?.(event, range);
        }
        return;
      }
      const context = currentCell(editor);
      if (!context) return;
      const target = adjacentCell(context.cell, context.row, context.table, event.shiftKey);
      if (target) {
        event.preventDefault();
        focusCell(target);
      } else if (!event.shiftKey) {
        const layout = selectionGrid(editor);
        if (!layout) return;
        event.preventDefault();
        editor.change(() => addRow(layout, layout.rows.length, 0));
      }
    });
  },
};
