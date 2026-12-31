import type { Schema } from '../../core/document/schema';
import type { BlockSpec } from '../../core/types';

// HTML clamps spans to these values.
export const maxRowSpan = 65534;
export const maxColSpan = 1000;

export type Cell = HTMLTableCellElement;
export type TableContent = Cell | HTMLTableCaptionElement;

export function setSpan(cell: Cell, name: 'rowSpan' | 'colSpan', value: number) {
  if (value > 1) cell[name] = value;
  else cell.removeAttribute(name.toLowerCase());
}

export function appendParagraph(cell: TableContent) {
  const p = cell.ownerDocument.createElement('p');
  p.append(cell.ownerDocument.createElement('br'));
  cell.append(p);
}

export function addCell(row: HTMLTableRowElement, before: Cell | null = null, header = false) {
  const cell = row.ownerDocument.createElement(header ? 'th' : 'td');
  appendParagraph(cell);
  row.insertBefore(cell, before);
  return cell;
}

export function isEmptyCell(cell: Cell) {
  const line = cell.firstElementChild;
  return cell.childNodes.length === 1 && line?.localName === 'p' &&
    (!line.firstChild || (line.childNodes.length === 1 && line.firstChild.nodeName === 'BR'));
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

export function normalizeCell(cell: Element, schema: Schema) {
  if (cell instanceof HTMLTableCellElement) {
    const height = rowSpan(cell);
    if (height !== cell.rowSpan) setSpan(cell, 'rowSpan', height);
  } else if (!(cell instanceof HTMLTableCaptionElement)) return;
  const first = cell.firstChild;
  if (!first) return appendParagraph(cell);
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

export const readCell: BlockSpec['read'] = (source, target, schema) => {
  if (target instanceof HTMLElement) normalizeCell(target, schema);
  if (!(source instanceof HTMLTableCellElement)) return;
  for (const key of ['rowSpan', 'colSpan'] as const) {
    const value = key === 'rowSpan' ? rowSpan(source) : source.colSpan;
    if (value <= 1) continue;
    if (target instanceof HTMLTableCellElement) target[key] = value;
    else if (!(target instanceof HTMLElement)) target.attrs = { ...target.attrs, [key]: value };
  }
};

export const cleanStructure: BlockSpec['read'] = (_, target, _schema, _editing, context) => {
  if (!(target instanceof HTMLElement)) return;
  for (const node of [...target.childNodes]) {
    if (node instanceof Text && !node.data.trim()) node.remove();
  }
  // A pasted table needs an editable endpoint, even when its HTML contains no cells.
  if (context?.range && target instanceof HTMLTableElement && !target.querySelector('td,th,caption')) {
    addCell(target.rows[0] ?? target.insertRow(), null);
  }
};
