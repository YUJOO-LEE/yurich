import type { Schema } from './schema';
import { isBlock } from './schema';
import { isList, renameElement } from './dom';
import { childWithin, convertListItem, isIndentation, liftListItems, liftQuote } from './lifting';
import { collapseInside, getRange } from './selection';

const isTextBlock = (node: Node, schema: Schema): node is HTMLElement =>
  isBlock(node, schema) && !isList(node);

const innermostBlock = (node: Node, root: HTMLElement, schema: Schema): HTMLElement | null => {
  for (let current: Node | null = node; current && current !== root; current = current.parentNode) {
    if (isTextBlock(current, schema)) return current;
  }
  return null;
};

const hasSelectedText = (range: Range, block: HTMLElement): boolean => {
  const inside = document.createRange();
  inside.selectNodeContents(block);
  if (range.compareBoundaryPoints(Range.START_TO_START, inside) > 0) {
    inside.setStart(range.startContainer, range.startOffset);
  }
  if (range.compareBoundaryPoints(Range.END_TO_END, inside) < 0) {
    inside.setEnd(range.endContainer, range.endOffset);
  }
  return inside.toString() !== '';
};

const boundaryNode = (node: Node, offset: number): Node =>
  node.childNodes[offset] ?? node.lastChild ?? node;

export const selectedBlocks = (root: HTMLElement, range: Range, schema: Schema): HTMLElement[] => {
  const first = innermostBlock(boundaryNode(range.startContainer, range.startOffset), root, schema);
  const last = innermostBlock(boundaryNode(range.endContainer, range.endOffset), root, schema);
  if (!first) return [];
  if (!last || first === last) return [first];

  const blocks = Array.from(root.querySelectorAll<HTMLElement>(schema.blockSelector)).filter(el =>
    isTextBlock(el, schema) && !el.querySelector(schema.blockSelector) && range.intersectsNode(el));

  // Triple-click ends the selection at offset 0 of the next block; that block is not selected
  if (blocks.length > 1 && !hasSelectedText(range, blocks[blocks.length - 1])) blocks.pop();
  return blocks;
};

// An empty editor has no block for a block command to act on, so it gets one first
export const blockRange = (root: HTMLElement): Range | null => {
  if (!getRange(root)) return null;
  if (root.childNodes.length === 0) {
    const p = document.createElement('p');
    p.append(document.createElement('br'));
    root.append(p);
    window.getSelection()?.collapse(p, 0);
  }
  return getRange(root);
};

export const withBlockSelection = (root: HTMLElement, schema: Schema, edit: () => HTMLElement | null): void => {
  const selection = window.getSelection();
  const range = getRange(root);
  if (!selection || !range) return;

  // Keep expanded ranges attached to their selected side of a block boundary.
  const boundary = (node: Node, offset: number, after = offset > 0 && offset === node.childNodes.length) => {
    const adjacent = node.childNodes[offset - Number(after)];
    return (): [Node, number] | null => {
      if (adjacent && root.contains(adjacent)) {
        const parent = adjacent.parentNode!;
        if (parent !== node && isBlock(adjacent, schema)) return [adjacent, after ? adjacent.childNodes.length : 0];
        if (parent !== node && adjacent.nodeName === 'BR' && parent.childNodes.length === 1) return [parent, 0];
        return [parent, Array.prototype.indexOf.call(parent.childNodes, adjacent) + Number(after)];
      }
      if (node === root || !root.contains(node)) return null;
      const length = node.nodeType === Node.TEXT_NODE ? (node as Text).length : node.childNodes.length;
      return [node, Math.min(offset, length)];
    };
  };

  const { startContainer, startOffset, endContainer, endOffset, collapsed } = range;
  const backward = !collapsed && selection.anchorNode === endContainer && selection.anchorOffset === endOffset;
  const start = boundary(startContainer, startOffset);
  const end = collapsed ? start : boundary(endContainer, endOffset, true);
  const last = edit();
  if (!last) return;

  const anchor = backward ? end() : start();
  const focus = collapsed ? anchor : backward ? start() : end();
  if (anchor && focus) {
    if (selection.anchorNode !== anchor[0] || selection.anchorOffset !== anchor[1] ||
        selection.focusNode !== focus[0] || selection.focusOffset !== focus[1]) selection.setBaseAndExtent(...anchor, ...focus);
  } else if (collapsed && startOffset === 0) selection.collapse(last, 0);
  else if (collapsed || !root.contains(selection.anchorNode) || selection.anchorNode === root) collapseInside(last);
};

export const enclosingFormat = (node: Node, root: HTMLElement, selector: string): HTMLElement | null => {
  const element = node instanceof Element ? node : node.parentElement;
  const format = element?.closest<HTMLElement>(selector) ?? null;
  return format !== root && root.contains(format) ? format : null;
};

export const prepareBackspaceLift = (root: HTMLElement, range: Range, schema: Schema): (() => HTMLElement | null) | null => {
  if (!range.collapsed || range.startContainer === root) return null;
  const { startContainer, startOffset } = range;
  if (startOffset && startContainer.nodeType === Node.TEXT_NODE) return null;
  const right = startContainer.childNodes[startOffset];
  const format = enclosingFormat(startContainer, root, 'li, blockquote');
  if (!format || !isBlock(format, schema)) return null;

  const start = right ?? startContainer;
  const quote = format.localName === 'blockquote';
  const child = childWithin(format, start);
  const boundary = quote && child && isBlock(child, schema) ? child : format;
  if (!right && startOffset !== 0) {
    const line = innermostBlock(start, root, schema);
    if (startOffset !== 1 || startContainer.firstChild?.nodeName !== 'BR' ||
        !line || line.textContent || line.querySelectorAll('br').length !== 1) return null;
  }

  for (let node: Node = start; node !== boundary; node = node.parentNode!) {
    let previous = node.previousSibling;
    const direct = node.parentNode === format;
    while (direct && previous && isIndentation(previous) &&
      (isBlock(node, schema) || (quote && /[\n\r]/.test(previous.textContent ?? '')))) previous = previous.previousSibling;
    if (previous) {
      if (quote && direct && isBlock(previous, schema)) break;
      return null;
    }
  }
  return quote ? () => liftQuote(format, new Set([child ?? format]), schema) : () => liftListItems([format], schema, start);
};

const liftSelectedQuotes = (blocks: HTMLElement[], root: HTMLElement, range: Range, schema: Schema): HTMLElement | null => {
  const quotes = new Map<HTMLElement, Set<Node>>();
  for (const block of blocks) {
    const quote = enclosingFormat(block, root, 'blockquote');
    if (!quote) continue;
    let lines = quotes.get(quote);
    if (!lines) quotes.set(quote, lines = new Set());
    const target = block === quote && range.collapsed ? boundaryNode(range.startContainer, range.startOffset) : block;
    const child = childWithin(quote, target);
    if (child) lines.add(child);
  }

  if (!range.collapsed) {
    for (const [quote, lines] of quotes) {
      for (const child of quote.childNodes) {
        if (!isBlock(child, schema) && !isIndentation(child) && range.intersectsNode(child) &&
            (range.endContainer !== child || range.endOffset !== 0)) lines.add(child);
      }
    }
  }
  let last: HTMLElement | null = null;
  for (const [quote, lines] of quotes) last = liftQuote(quote, lines, schema) ?? last;
  return last;
};

const matchesBlock = (block: HTMLElement, tag: string, root: HTMLElement): boolean =>
  block.localName === tag || (tag === 'blockquote' && enclosingFormat(block, root, tag) !== null);

export const setBlock = (root: HTMLElement, schema: Schema, tag: string, toggle = false): void => {
  const spec = schema.blocks.get(tag);
  if (!spec || spec.tag !== tag || tag === 'li' || tag === 'ul' || tag === 'ol') return;

  const range = blockRange(root);
  if (!range) return;
  const blocks = selectedBlocks(root, range, schema);
  const turnOff = toggle && blocks.every(block => matchesBlock(block, tag, root));
  const target = turnOff ? 'p' : tag;

  withBlockSelection(root, schema, () => {
    if (turnOff && tag === 'blockquote') return liftSelectedQuotes(blocks, root, range, schema);
    let last: HTMLElement | null = null;
    for (const block of blocks) {
      if (matchesBlock(block, target, root)) last = block;
      else last = block.localName === 'li' ? convertListItem(block, target) : renameElement(block, target);
    }
    return last;
  });
};

export const isBlockActive = (root: HTMLElement, schema: Schema, tag: string): boolean => {
  const range = getRange(root);
  if (!range) return false;
  const blocks = selectedBlocks(root, range, schema);
  return blocks.length > 0 && blocks.every(block => matchesBlock(block, tag, root));
};

export const setBlockStyle = (root: HTMLElement, schema: Schema, property: string, value: string): void => {
  if (!schema.blockStyles.get(property)?.has(value)) return;

  const range = blockRange(root);
  if (!range) return;
  for (const block of selectedBlocks(root, range, schema)) {
    block.style.setProperty(property, value);
  }
};

export const getBlockStyle = (root: HTMLElement, schema: Schema, property: string): string | null => {
  const range = getRange(root);
  if (!range) return null;
  const [block] = selectedBlocks(root, range, schema);
  return block?.style.getPropertyValue(property) || null;
};
