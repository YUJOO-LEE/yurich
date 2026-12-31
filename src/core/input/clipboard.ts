import { emptyParagraph, ensureBlock, enclosingFormat, innermostBlock } from '../formatting/blocks';
import { isBlock, type Schema } from '../document/schema';
import { isAtomic, isList, repairBreak, topLevelChild, unwrap, wrapLooseContent } from '../dom/nodes';
import { sanitizeFragment, type ReadContext } from '../html/sanitize';
import { collapseToEnd } from '../dom/selection';
import { linkFragment } from './auto-link';
import { measureCharacters } from '../document/count';
import { plainText } from '../document/serialize';
import type { MarkSpec } from '../types';

const canJoin = (left: HTMLElement, right: HTMLElement, schema: Schema): boolean =>
  left.parentNode === right.parentNode && left.localName !== 'pre' && right.localName !== 'pre' &&
  !right.querySelector(schema.blockSelector);

const hasContent = (node: Element | DocumentFragment, selector = 'img,table,li') =>
  node.querySelector(selector) || node.textContent.trim();

export const insertInline = (range: Range, fragment: DocumentFragment, schema: Schema, focus = true): void => {
  schema.table?.prepareCells(range)?.clear();
  const parent = range.commonAncestorContainer;
  const last = fragment.lastChild;
  // Deleting across sibling blocks leaves the range between the two surviving halves.
  const left = innermostBlock(range.startContainer, parent, schema);
  const right = innermostBlock(range.endContainer, parent, schema);
  range.deleteContents();
  if (left) {
    range.selectNodeContents(left);
    range.collapse(false);
    if (right && canJoin(left, right, schema)) {
      left.append(...right.childNodes);
      right.remove();
    }
  }

  if (!last) return;
  range.insertNode(fragment);

  repairBreak(last, schema);
  if (focus) collapseToEnd(last);
};

export const insertText = (root: HTMLElement, range: Range, schema: Schema, text: string, requireSelection = false): void => {
  if (range.collapsed && (!text || requireSelection)) return;
  const parent = range.commonAncestorContainer;
  if (parent instanceof Text && !/[\r\n]/.test(text)) {
    const start = range.startOffset;
    parent.replaceData(start, range.endOffset - start, text);
    getSelection()?.collapse(parent, start + text.length);
    return;
  }
  const fragment = textFragment(root, range, text);
  insertInline(range, fragment, schema);
};

const textFragment = (root: HTMLElement, range: Range, text: string): DocumentFragment => {
  ensureBlock(root, range);
  const fragment = document.createDocumentFragment();
  if (enclosingFormat(range.startContainer, root, ['pre'])) {
    fragment.append(text);
  } else {
    // Outside <pre> a raw newline renders as a space
    text.split(/\r\n?|\n/).forEach((line, index) => {
      if (index > 0) fragment.append(document.createElement('br'));
      if (line) fragment.append(line);
    });
  }

  return fragment;
};

const pasteLength = (
  range: Range, schema: Schema, text: string, available: number, first: Node | null, last: Node | null,
  acrossCells: boolean,
): number => {
  const { startContainer, endContainer } = range;
  const remaining = (block: Node | null, before = false) => {
    // Separators between sibling items already count toward the document length.
    if (isList(block)) block = topLevelChild(block, before ? startContainer : endContainer);
    if (!block) return '';
    const side = new Range();
    side.selectNodeContents(block);
    if (before) side.setEnd(startContainer, range.startOffset);
    else side.setStart(endContainer, range.endOffset);
    return plainText(block, schema, side);
  };
  // Each surviving half is separated from the pasted blocks by a newline.
  if (first) {
    if (remaining(first, true).trim()) available--;
    if (!acrossCells && remaining(last).trim()) available--;
    return available < 0 ? available : measureCharacters(text, available);
  }
  const left = innermostBlock(startContainer, document, schema);
  let right = acrossCells ? null : innermostBlock(endContainer, document, schema);
  if (left && right && left !== right && !canJoin(left, right, schema)) {
    available--;
    right = null;
  }
  if (available >= text.length) return text.length;
  // A pasted modifier can complete a grapheme on either side of a formatting boundary.
  const before = remaining(left, true);
  const budget = available + measureCharacters(before);
  const combined = before + text;
  let end = measureCharacters(combined, budget);
  const after = end < combined.length && remaining(right);
  if (after) {
    const next = measureCharacters(combined, budget + 1);
    if (measureCharacters(combined.slice(0, next) + after) <= budget + measureCharacters(after)) end = next;
  }
  return end - before.length;
};

const trimFragment = (
  fragment: DocumentFragment, runs: [ChildNode, number][], end: number,
): ChildNode => {
  // Keep the first list item if present. A list without items still consumes a newline.
  const [node, start] = runs.find(([node, start]) =>
    start + (node instanceof Text ? node.length : Number(node.nodeName === 'BR' || node.nodeName === 'IMG')) >= end &&
    (!isList(node) || !node.firstElementChild))!;
  // A truncated label must not keep the identity of the complete token.
  if (node instanceof Text && end - start < node.length && isAtomic(node)) unwrap(node.parentElement!);
  const tail = new Range();
  if (node instanceof Text || start === end) tail.setStart(node, end - start);
  else tail.setStartAfter(node);
  tail.setEnd(fragment, fragment.childNodes.length);
  tail.deleteContents();
  if (start === end && node.nodeName !== 'LI') node.replaceWith(emptyParagraph());
  return node;
};

export const pasteContent = (
  root: HTMLElement, range: Range, schema: Schema, html: string, text = '', link?: MarkSpec, available?: number,
  context?: ReadContext,
): string | undefined => {
  if (!html && !text) return;
  const fragment = html ? sanitizeFragment(html, schema, context) :
    link && text.includes(':') ? textFragment(root, range, text) : null;
  if (context?.fallback?.()) return;
  if (fragment && (!fragment.firstChild || (/<img\b/i.test(html) && !hasContent(fragment, 'img')))) return;
  const table = schema.table;
  const cells = table?.prepareCells(range);
  if (cells && available != null) available -= cells.separators;
  let blocks = false;
  if (fragment?.querySelector(schema.blockSelector)) {
    root = table?.cellAt(range.startContainer) ?? root;
    wrapLooseContent(fragment, schema);
    // Decide whether the paste splits the current line before clipping any later paragraphs.
    const only = fragment.firstChild;
    if (only instanceof HTMLParagraphElement && !only.nextSibling && !only.querySelector(schema.blockSelector)) unwrap(only);
    else blocks = true;
  }

  const first = blocks ? topLevelChild(root, range.startContainer) : null;
  let last = blocks && !cells ? topLevelChild(root, range.endContainer) : first;
  const runs: [ChildNode, number][] = [];
  if (fragment && (available != null || link)) text = plainText(fragment, schema, undefined, runs);
  const cut = available == null ? text.length : pasteLength(range, schema, text, available, first, last, !!cells);
  if (cut < 0 || (!cut && text)) return;
  cells?.clear();
  if (!fragment) {
    const prefix = text.slice(0, cut);
    insertText(root, range, schema, prefix);
    return prefix;
  }
  if (cut < text.length) {
    const clipped = trimFragment(fragment, runs, cut);
    if (blocks && clipped.nodeName === 'BR') clipped.after(clipped.cloneNode());
  }
  if (link) linkFragment(text, runs, cut, link);
  if (!blocks) {
    ensureBlock(root, range);
    insertInline(range, fragment, schema);
    return;
  }

  const end = fragment.lastChild!;
  range.deleteContents();
  if (first && first === last && isBlock(first, schema)) {
    const split = range.startContainer !== first;
    range.setEnd(first, first.childNodes.length);
    last = first.cloneNode(false);
    last.appendChild(range.extractContents());
    // At a boundary between items neither neighbor is a split fragment.
    if (split) for (const item of [first.lastChild, last.firstChild]) {
      if (item instanceof HTMLLIElement && !hasContent(item)) item.remove();
    }
    first.after(fragment, last);
  } else range.insertNode(fragment);
  for (const part of [first, last]) {
    if (part instanceof Element && !hasContent(part)) part.remove();
  }
  if (table) table.focusEnd(end, collapseToEnd);
  else collapseToEnd(end);
};
