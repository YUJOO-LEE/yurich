import type { Schema } from './schema';
import { isList, sameAttributes, unwrap, wrapLooseContent } from './dom';
import { getRange, isBackward, keepTextSelection, setSelection } from './selection';
import { adaptBlocks, sanitizedElement } from './sanitize';

const mergeFollowing = (el: Element, caret?: Range | null): void => {
  let next = el.nextSibling;
  while (next instanceof Element && next.localName === el.localName && (isList(el) || sameAttributes(el, next))) {
    if (caret?.startContainer.childNodes[caret.startOffset] === next) {
      // Moving the end before the start collapses the caret at the join.
      caret.setEnd(el, el.childNodes.length);
    }
    el.append(...next.childNodes);
    next.remove();
    next = el.nextSibling;
  }
};

const normalizeList = (list: HTMLElement): void => {
  for (const child of Array.from(list.childNodes)) {
    if (child.nodeName === 'LI') continue;
    if (child instanceof Text && !child.data.trim()) {
      child.remove();
      continue;
    }
    const li = list.ownerDocument.createElement('li');
    child.replaceWith(li);
    li.append(child);
  }

  if (list.firstChild) mergeFollowing(list);
  else list.remove();
};

const normalizeBlock = (root: HTMLElement, block: Element, schema: Schema): void => {
  let top = block;
  const marks: Element[] = [];
  const lists: HTMLElement[] = [];

  for (const el of [block, ...block.querySelectorAll('*')]) {
    if (!root.contains(el)) continue;
    const tag = el.localName;
    if (tag === 'br') continue;

    const mark = schema.marks.get(tag);
    const spec = mark ?? schema.blocks.get(tag);
    if (!spec) {
      keepTextSelection(() => unwrap(el));
      continue;
    }

    let current = el;
    if (spec.tag !== tag) {
      current = sanitizedElement(el.ownerDocument, el, spec.tag, schema, mark);
      current.append(...el.childNodes);
      el.replaceWith(current);
    }
    if (el === top) top = current;
    if (isList(current)) lists.push(current);

    if (mark) {
      const outer = current.parentElement?.closest(spec.tag);
      if (outer && outer !== root && root.contains(outer)) keepTextSelection(() => unwrap(current));
      else if (current !== top) marks.push(current);
    }
  }

  // WebKit tracks text merges in a live range, but its visible selection can lag behind.
  const sel = getSelection();
  const normalizeText = (candidates: Element[] = []) => {
    const range = getRange(top, sel);
    const backward = range && isBackward(sel!, range);
    top.normalize();
    // Remove empty children before merging the outer marks and their inner runs.
    for (let i = candidates.length - 1; i >= 0; i--) {
      if (!candidates[i].firstChild) candidates[i].remove();
    }
    if (range) {
      if (backward) setSelection(sel!, range.endContainer, range.endOffset, range.startContainer, range.startOffset);
      else setSelection(sel!, range.startContainer, range.startOffset, range.endContainer, range.endOffset);
    }
  };
  normalizeText(marks);

  if (marks.length) {
    const range = getRange(top, sel);
    keepTextSelection(() => {
      for (const el of marks) mergeFollowing(el, range?.collapsed ? range : null);
    });
    normalizeText();
  }

  for (const list of lists) {
    if (root.contains(list)) normalizeList(list);
  }
};

export const normalize = (
  root: HTMLElement, schema: Schema, dirty: Set<Node | null>, full: boolean, previousSelector: string | false,
): void => {
  full ||= !!previousSelector;
  dirty.delete(null);
  if (!full && !dirty.size) return;

  keepTextSelection(() => {
    if (previousSelector) adaptBlocks(root, schema, previousSelector);
    let rootChanged = full || dirty.has(root);
    const wrapped = rootChanged ? wrapLooseContent(root, schema) : [];
    const blocks = full ? Array.from(root.children) : [...wrapped, ...dirty];

    for (const block of blocks) {
      if (!(block instanceof Element) || block.parentNode !== root) continue;
      normalizeBlock(root, block, schema);
      rootChanged ||= block.parentNode !== root;
    }

    // A block removed between two lists leaves them adjacent without either being edited
    if (!rootChanged) return;
    for (let child = root.firstElementChild; child; child = child.nextElementSibling) {
      if (isList(child)) mergeFollowing(child);
    }
  });
};
