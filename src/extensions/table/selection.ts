import type { EditorInstance } from '../../core/types';
import type { InputRange } from '../../core/dom/selection';
import { appendParagraph, type Cell, type TableContent } from './cells';

const contentSelector = 'td,th,caption';
const contentBoundary = contentSelector + ',table,[role=textbox]';

function closest(node: Node | null, selector: string) {
  return (node instanceof Element ? node : node?.parentElement)?.closest(selector);
}

export function cellAt(node: Node | null) {
  const part = closest(node, contentBoundary);
  if (part instanceof HTMLTableCellElement || part instanceof HTMLTableCaptionElement) return part;
}

export function selectionInTable(editor: EditorInstance) {
  const selection = getSelection();
  if (!selection?.rangeCount) return false;
  const inside = (node: Node | null) => {
    const table = closest(node, 'table');
    return !!table && editor.el?.contains(table);
  };
  return inside(selection.anchorNode) || (selection.anchorNode !== selection.focusNode && inside(selection.focusNode));
}

export function cellRange(range: Range) {
  if (range.collapsed) return;
  const first = cellAt(range.startContainer);
  const last = cellAt(range.endContainer);
  if (first === last) return;
  const startTable = first?.closest('table');
  const endTable = last?.closest('table');
  if (!startTable && !endTable) return;
  if ((!endTable && startTable?.contains(range.endContainer)) ||
      (!startTable && endTable?.contains(range.startContainer))) return;
  return { first, last, startTable, endTable };
}

type CellRange = InputRange & { selected?: Cell[] };

export function prepareCells(range: CellRange) {
  if (range.collapsed) return;
  if (range.selected) {
    const [first, ...rest] = range.selected;
    return {
      separators: rest.length,
      clear() {
        for (const cell of rest) {
          cell.textContent = '';
          appendParagraph(cell);
        }
        first.textContent = '';
        getSelection()?.collapse(first, 0);
      },
    };
  }
  const cells = cellRange(range);
  if (!cells) return;
  let { first, last, startTable, endTable } = cells;
  const parent = range.commonAncestorContainer;

  // The selection follows DOM order, which can differ from table.rows for a footer.
  const middle: TableContent[] = [];
  const collect = (table: HTMLTableElement, scope: Element = table) => {
    for (const cell of scope.querySelectorAll<TableContent>(contentSelector)) {
      if (cell === last) break;
      if (cell !== first && range.intersectsNode(cell) && cell.closest('table') === table) middle.push(cell);
    }
  };
  const remaining: Range[] = [];
  if (startTable !== endTable) {
    // Clear only the selected side of each enclosing cell up to the common ancestor.
    const climb = (table: HTMLTableElement | null | undefined, start: boolean) => {
      if (!table || table.parentNode === parent) return table;
      if ((start ? first : last)?.contains(parent)) return;
      while (table) {
        const outer = cellAt(table.parentElement);
        if (!outer || outer.contains(parent)) break;
        collect(table);
        const part = new Range();
        if (start) {
          part.setStartAfter(table);
          part.setEnd(outer, outer.childNodes.length);
          first = outer;
        } else {
          part.setStart(outer, 0);
          part.setEndBefore(table);
          last = outer;
        }
        remaining.push(part);
        table = outer.closest('table');
      }
      return table;
    };
    startTable = climb(startTable, true);
    endTable = climb(endTable, false);
  }

  // Firefox can delete text outside the selection when splitting a cloned range across a table.
  const head = new Range();
  const tail = new Range();
  head.setStart(range.startContainer, range.startOffset);
  if (startTable && cells.first) head.setEnd(cells.first, cells.first.childNodes.length);
  else head.setEndBefore(endTable!);
  if (endTable && cells.last) tail.setStart(cells.last, 0);
  else tail.setStartAfter(startTable!);
  tail.setEnd(range.endContainer, range.endOffset);

  if (startTable && startTable === endTable) {
    if (first?.nextElementSibling !== last && parent instanceof Element) collect(startTable, parent);
  } else {
    if (startTable) collect(startTable);
    if (endTable) collect(endTable);
    if (startTable && endTable) {
      const between = new Range();
      between.setStartAfter(startTable);
      between.setEndBefore(endTable);
      remaining.push(between);
    }
  }
  const clearTail = () => {
    for (const cell of middle) {
      cell.textContent = '';
      appendParagraph(cell);
    }
    for (const part of remaining) part.deleteContents();
    tail.deleteContents();
  };
  return {
    // An end point between blocks leaves no partial paragraph after the table.
    separators: middle.length + Number(range.endContainer !== parent),
    clear() {
      range.collapse(true);
      head.deleteContents();
      clearTail();
    },
    compose(root: HTMLElement) {
      range.setEnd(head.endContainer, head.endOffset);
      return () => {
        if ((!cells.first || root.contains(cells.first)) && (!cells.last || root.contains(cells.last))) clearTail();
      };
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
  const anchor = selection.anchorNode;
  if (selection.rangeCount > 1 || anchor instanceof HTMLTableRowElement) return wholeCell(selection.getRangeAt(0));
  const cell = closest(anchor, contentBoundary);
  if (cell instanceof HTMLTableCellElement) return cell;
}

function cellSelection(root: Node, selection: Selection) {
  if (!selection.rangeCount || !root.contains(selection.focusNode)) return;
  const cell = anchorCell(selection);
  const row = cell?.parentElement;
  if (!cell || !(row instanceof HTMLTableRowElement)) return;
  const table = row.closest('table');
  if (!table || table.closest('[role=textbox]') !== root) return;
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

export function currentCell(editor: EditorInstance) {
  const selection = getSelection();
  if (editor.el && selection) return cellSelection(editor.el, selection);
}

// Use the first cell as the insertion point without selecting intermediate columns.
export function inputRange(root: Node): InputRange | null {
  const selection = getSelection();
  if (!selection || (selection.rangeCount < 2 && !(selection.anchorNode instanceof HTMLTableRowElement))) return null;
  const context = cellSelection(root, selection);
  if (!context) return null;
  const range: CellRange = new Range();
  range.selectNodeContents(context.cell);
  const cells = context.selectedCells ? [...context.selectedCells] : [context.cell];
  range.selected = cells;
  range.cells = (read, schema, image) => cells.map(cell => read(cell, schema, undefined, undefined, image)).join('\n');
  return range;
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
  if (line instanceof HTMLTableElement) return getSelection()?.collapse(cell, 0);
  const first = line.firstChild;
  if (!(first instanceof HTMLLIElement)) return getSelection()?.collapse(first instanceof Text ? first : line, 0);
  const offset = first.firstChild instanceof HTMLInputElement ? 1 : 0;
  const content = first.childNodes[offset];
  if (content instanceof Text || content instanceof HTMLParagraphElement) getSelection()?.collapse(content, 0);
  else getSelection()?.collapse(first, offset);
}

// A trailing section or row can be empty when a merged cell covers it.
export function focusEnd(table: Node, collapse: (node: Node, beforeBreak?: boolean) => void) {
  if (!(table instanceof HTMLTableElement)) return collapse(table);
  const cells = table.querySelectorAll(contentSelector);
  const cell = cells[cells.length - 1];
  if (!cell) return;
  const block = cell.lastChild ?? cell;
  let last = block;
  while (last.lastChild) last = last.lastChild;
  const placeholder = last.nodeName === 'BR' &&
    (!last.previousSibling || last.previousSibling.nodeName === 'BR' || last.previousSibling.nodeName === 'INPUT');
  collapse(block, placeholder);
}
