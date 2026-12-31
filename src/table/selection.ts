import type { EditorInstance } from '../core/types';
import { appendParagraph, type Cell } from './cells';

export function cellAt(node: Node | null) {
  return (node instanceof Element ? node : node?.parentElement)?.closest<Cell>('td,th');
}

export function acrossCells(range: Range) {
  const first = cellAt(range.startContainer);
  const last = cellAt(range.endContainer);
  if (!first || !last || first === last) return;
  const table = first.closest('table');
  if (table && table === last.closest('table')) return { first, last };
}

// Native ranges follow DOM order, which can differ from table.rows for a footer.
export function selectTail(range: Range, first: Cell, last: Cell) {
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
        appendParagraph(cell);
      }
      tail.deleteContents();
    },
  };
}

export function prepareCells(range: Range) {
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

export function anchorCell(selection: Selection) {
  return selection.rangeCount > 1 || selection.anchorNode instanceof HTMLTableRowElement
    ? wholeCell(selection.getRangeAt(0)) : cellAt(selection.anchorNode);
}

export function currentCell(editor: EditorInstance) {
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

export function adjacentCell(cell: Cell, row: HTMLTableRowElement, table: HTMLTableElement, back: boolean) {
  const sibling = back ? cell.previousElementSibling : cell.nextElementSibling;
  if (sibling instanceof HTMLTableCellElement) return sibling;
  const step = back ? -1 : 1;
  for (let i = row.rowIndex + step; table.rows[i]; i += step) {
    const cells = table.rows[i].cells;
    if (cells.length) return cells[back ? cells.length - 1 : 0];
  }
}

export function focusCell(cell?: Cell) {
  if (!cell) return;
  const line = cell.firstElementChild ?? cell;
  const first = line.firstChild;
  getSelection()?.collapse(first instanceof Text ? first : line, 0);
}

// A trailing section or row can be empty when a merged cell covers it.
export function focusEnd(table: Node, collapse: (node: Node, beforeBreak?: boolean) => void) {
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
