import type { MarkSpec } from './types';
import { canonicalSpec, type Schema } from './schema';
import { getOutputDocument } from './sanitize';
import { isList, unwrap } from './dom';
import { isAllowedAttributeName, validatedMarkAttributes } from './html-policy';
import { collapseToEnd, isBackward, keepTextSelection, setSelection } from './selection';

const closestMark = (node: Node, spec: MarkSpec, root: HTMLElement): HTMLElement | null => {
  for (let current: Node | null = node; current && current !== root; current = current.parentNode) {
    if (!(current instanceof HTMLElement)) continue;
    if (current.localName === spec.tag || spec.aliases?.includes(current.localName)) return current;
  }
  return null;
};

export const isolatePiece = (node: Text, start: number, end: number): Text => {
  if (end < node.length) node.splitText(end);
  return start > 0 ? node.splitText(start) : node;
};

const selectedTextNodes = (root: HTMLElement, range: Range, split = false): Text[] => {
  const ancestor = range.commonAncestorContainer;
  if (ancestor instanceof Text) return [isolatePiece(ancestor, range.startOffset, range.endOffset)];
  const walker = document.createTreeWalker(ancestor, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];

  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    if (!range.intersectsNode(node)) continue;
    // Text directly under the root or a list is whitespace between blocks, not content
    if (node.parentNode === root || isList(node.parentNode)) continue;

    const start = node === range.startContainer ? range.startOffset : 0;
    const end = node === range.endContainer ? range.endOffset : node.length;
    if (start >= end) continue;
    const target = split ? isolatePiece(node, start, end) : node;
    if (target !== node) walker.currentNode = target;
    nodes.push(target);
  }
  return nodes;
};

const setAttributes = (el: Element, spec: MarkSpec, attrs: Record<string, string>, text: string): void => {
  // Rules may inspect other pending attributes, so give them an element in an inert document.
  const candidate = getOutputDocument().createElement(spec.tag);
  candidate.textContent = text;
  for (const { name, value } of el.attributes) {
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

const allMarked = (root: HTMLElement, nodes: Text[], spec: MarkSpec): boolean =>
  nodes.length > 0 && nodes.every(node => closestMark(node, spec, root));

export const isMarkActive = (root: HTMLElement, range: Range, spec: MarkSpec): boolean =>
  range.collapsed || range.commonAncestorContainer instanceof Text
    ? !!closestMark(range.startContainer, spec, root)
    : allMarked(root, selectedTextNodes(root, range), spec);

export const wrapMark = (target: Text, spec: MarkSpec, attrs?: Record<string, string>): void => {
  const wrapper = target.ownerDocument.createElement(spec.tag);
  if (attrs) setAttributes(wrapper, spec, attrs, target.data);
  target.replaceWith(wrapper);
  wrapper.append(target);
};

export type MarkAction = 'set' | 'toggle' | 'remove';

export const applyMark = (
  root: HTMLElement,
  range: Range,
  spec: MarkSpec,
  mode: MarkAction,
  attrs?: Record<string, string>,
  text?: string,
): void => {
  if (range.collapsed) {
    if (mode === 'remove') {
      const mark = closestMark(range.startContainer, spec, root);
      if (mark) keepTextSelection(() => unwrap(mark));
      return;
    }
    if (!text) return;
    range.insertNode(new Text(text));
  }

  const targets = selectedTextNodes(root, range, true);
  if (!targets.length) return;
  const remove = mode === 'remove' || (mode === 'toggle' && allMarked(root, targets, spec));
  for (const target of targets) {
    if (remove) {
      clearMark(root, target, spec);
      continue;
    }
    const existing = closestMark(target, spec, root);
    if (!existing) wrapMark(target, spec, attrs);
    else if (attrs) setAttributes(existing, spec, attrs, existing.textContent ?? '');
  }
  const last = targets[targets.length - 1];
  range.setStart(targets[0], 0);
  range.setEnd(last, last.length);
};

const liftOut = (mark: HTMLElement, target: Text): void => {
  // Including the outer edge of the mark lets extractContents clone the full nesting.
  if (mark.firstChild !== target) {
    const before = new Range();
    before.setStartBefore(mark);
    before.setEndBefore(target);
    mark.before(before.extractContents());
  }
  if (mark.lastChild !== target) {
    const after = new Range();
    after.setStartAfter(target);
    after.setEndAfter(mark);
    mark.after(after.extractContents());
  }
  unwrap(mark);
};

const clearMark = (root: HTMLElement, target: Text, spec: MarkSpec): void => {
  let mark: HTMLElement | null;
  while ((mark = closestMark(target, spec, root))) liftOut(mark, target);
};

export const clearFormatting = (root: HTMLElement, range: Range, schema: Schema): void => {
  if (range.collapsed) return;
  const selection = getSelection()!;
  const backward = isBackward(selection, range);
  const marked = (node: Text) => node.parentElement !== root && schema.marks.has(node.parentElement!.localName);
  const strip = (node: Text): void => {
    while (marked(node)) liftOut(node.parentElement!, node);
  };
  const ancestor = range.commonAncestorContainer;
  if (ancestor instanceof Text) {
    if (!marked(ancestor)) return;
    const [target] = selectedTextNodes(root, range, true);
    strip(target);
    if (backward) setSelection(selection, target, target.length, target, 0);
    else range.selectNodeContents(target);
    return;
  }

  // Split only the two boundaries. Whole marks inside the range can then be unwrapped once.
  const end = range.cloneRange();
  end.collapse(false);
  const first = new Text();
  const last = new Text();
  end.insertNode(last);
  range.insertNode(first);
  strip(first);
  strip(last);
  range.setStart(first, 0);
  range.setEnd(last, 0);
  for (const el of (range.commonAncestorContainer as Element).querySelectorAll('*')) {
    if (schema.marks.has(el.localName) && range.intersectsNode(el)) unwrap(el);
  }
  if (backward) setSelection(selection, last, 0, first, 0);
  first.remove();
  last.remove();
};

export const formatTypedText = (
  root: HTMLElement,
  caret: Range,
  text: string,
  marks: ReadonlyMap<string, boolean>,
  schema: Schema,
): void => {
  const node = caret.startContainer;
  const end = caret.startOffset;
  const start = end - text.length;
  if (!caret.collapsed || !(node instanceof Text) || start < 0) return;

  // Resolve all marks before edits because extensions can share aliases.
  let changes: [MarkSpec, boolean][] | undefined;
  for (const [tag, enabled] of marks) {
    const spec = canonicalSpec(schema.marks, tag);
    if (spec && !!closestMark(node, spec, root) !== enabled) (changes ??= []).push([spec, enabled]);
  }
  if (!changes) return;

  // Browsers can insert non-breaking spaces at the edges of typed text.
  if (node.data.slice(start, end).replaceAll('\u00a0', ' ') !== text.replaceAll('\u00a0', ' ')) return;
  const target = isolatePiece(node, start, end);
  for (const [spec, enabled] of changes) {
    if (enabled) wrapMark(target, spec);
    else clearMark(root, target, spec);
  }
  collapseToEnd(target);
};
