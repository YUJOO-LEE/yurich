import type { MarkSpec } from './types';
import { isList, keepTextSelection, unwrap } from './dom';
import { isAllowedAttributeName, validatedMarkAttributes } from './html-policy';
import { collapseToEnd, selectTextNodes } from './selection';

type Piece = { node: Text; start: number; end: number };

const closestMark = (node: Node, spec: MarkSpec, root: HTMLElement): HTMLElement | null => {
  for (let current: Node | null = node; current && current !== root; current = current.parentNode) {
    if (!(current instanceof HTMLElement)) continue;
    if (current.localName === spec.tag || spec.aliases?.includes(current.localName)) return current;
  }
  return null;
};

const piecesIn = (root: HTMLElement, range: Range): Piece[] => {
  const ancestor = range.commonAncestorContainer;
  const scope = ancestor.nodeType === Node.TEXT_NODE ? ancestor.parentNode! : ancestor;
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  const pieces: Piece[] = [];

  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    if (!range.intersectsNode(node)) continue;
    // Text directly under the root or a list is whitespace between blocks, not content
    if (node.parentNode === root || isList(node.parentNode)) continue;

    const start = node === range.startContainer ? range.startOffset : 0;
    const end = node === range.endContainer ? range.endOffset : node.length;
    if (start < end) pieces.push({ node, start, end });
  }
  return pieces;
};

const isolatePiece = ({ node, start, end }: Piece): Text => {
  if (end < node.length) node.splitText(end);
  return start > 0 ? node.splitText(start) : node;
};

const editPieces = (pieces: Piece[], edit: (target: Text) => void): void => {
  if (pieces.length === 0) return;
  const targets = pieces.map(isolatePiece);
  targets.forEach(edit);
  selectTextNodes(targets[0], targets[targets.length - 1]);
};

const setAttributes = (el: Element, spec: MarkSpec, attrs: Record<string, string>, text: string): void => {
  // Rules may inspect other pending attributes, so give them an element in an inert document.
  const candidate = el.ownerDocument.createElement('template').content.ownerDocument.createElement(spec.tag);
  candidate.textContent = text;
  for (const { name, value } of Array.from(el.attributes)) {
    if (isAllowedAttributeName(name)) candidate.setAttribute(name, value);
  }
  for (const [name, value] of Object.entries(attrs)) {
    if (isAllowedAttributeName(name.toLowerCase())) candidate.setAttribute(name, value);
  }

  const validated = new Map(validatedMarkAttributes(candidate, spec));
  for (const name of el.getAttributeNames()) {
    if (!validated.has(name)) el.removeAttribute(name);
  }
  for (const [name, value] of validated) {
    if (el.getAttribute(name) !== value) el.setAttribute(name, value);
  }
};

const piecesAreMarked = (root: HTMLElement, pieces: Piece[], spec: MarkSpec): boolean =>
  pieces.length > 0 && pieces.every(piece => closestMark(piece.node, spec, root));

export const isMarkActive = (root: HTMLElement, range: Range, spec: MarkSpec): boolean => range.collapsed
  ? closestMark(range.startContainer, spec, root) !== null
  : piecesAreMarked(root, piecesIn(root, range), spec);

const wrapMark = (target: Text, spec: MarkSpec, attrs?: Record<string, string>): void => {
  const wrapper = target.ownerDocument.createElement(spec.tag);
  if (attrs) setAttributes(wrapper, spec, attrs, target.data);
  target.replaceWith(wrapper);
  wrapper.append(target);
};

const applyMarkToText = (root: HTMLElement, target: Text, spec: MarkSpec, attrs?: Record<string, string>): void => {
  const existing = closestMark(target, spec, root);
  if (!existing) wrapMark(target, spec, attrs);
  else if (attrs) setAttributes(existing, spec, attrs, existing.textContent ?? '');
};

export const applyMark = (
  root: HTMLElement,
  range: Range,
  spec: MarkSpec,
  attrs?: Record<string, string>,
  text?: string,
): void => {
  if (range.collapsed) {
    if (!text) return;
    range.insertNode(document.createTextNode(text));
  }

  editPieces(piecesIn(root, range), target => applyMarkToText(root, target, spec, attrs));
};

const liftOut = (mark: HTMLElement, target: Text): void => {
  const before = document.createRange();
  before.setStart(mark, 0);
  before.setEndBefore(target);
  const after = document.createRange();
  after.setStartAfter(target);
  after.setEnd(mark, mark.childNodes.length);

  for (const [part, place] of [[before, 'before'], [after, 'after']] as const) {
    const content = part.extractContents();
    if (!content.textContent && !content.querySelector('br')) continue;
    const clone = mark.cloneNode(false) as HTMLElement;
    clone.append(content);
    mark[place](clone);
  }
  unwrap(mark);
};

const clearMark = (root: HTMLElement, target: Text, spec: MarkSpec): void => {
  for (let mark = closestMark(target, spec, root); mark; mark = closestMark(target, spec, root)) {
    liftOut(mark, target);
  }
};

export const removeMark = (root: HTMLElement, range: Range, spec: MarkSpec): void => {
  if (range.collapsed) {
    const mark = closestMark(range.startContainer, spec, root);
    if (mark) keepTextSelection(() => unwrap(mark));
    return;
  }

  editPieces(piecesIn(root, range), target => clearMark(root, target, spec));
};

export const formatTypedText = (
  root: HTMLElement,
  caret: Range,
  text: string,
  marks: ReadonlyMap<MarkSpec, boolean>,
): void => {
  const node = caret.startContainer;
  const end = caret.startOffset;
  const start = end - text.length;
  if (!text || !caret.collapsed || !(node instanceof Text) || start < 0) return;

  // Resolve all marks before edits because extensions can share aliases.
  let changes: [MarkSpec, boolean][] | undefined;
  for (const entry of marks) {
    const [spec, enabled] = entry;
    if (Boolean(closestMark(node, spec, root)) !== enabled) (changes ??= []).push(entry);
  }
  if (!changes) return;

  // Browsers can insert non-breaking spaces at the edges of typed text.
  if (node.data.slice(start, end).replaceAll('\u00a0', ' ') !== text.replaceAll('\u00a0', ' ')) return;
  const target = isolatePiece({ node, start, end });
  for (const [spec, enabled] of changes) {
    if (enabled) wrapMark(target, spec);
    else clearMark(root, target, spec);
  }
  collapseToEnd(target);
};

export const toggleMark = (root: HTMLElement, range: Range, spec: MarkSpec): void => {
  if (range.collapsed) return;
  const pieces = piecesIn(root, range);
  const remove = piecesAreMarked(root, pieces, spec);
  editPieces(pieces, target => {
    if (remove) clearMark(root, target, spec);
    else applyMarkToText(root, target, spec);
  });
};
