import { enclosingFormat } from '../formatting/blocks';
import type { Schema } from './schema';
import { isIndentation, repairBreak, isList, sameAttributes, unwrap, wrapLooseContent } from '../dom/nodes';
import { getRange, isBackward, keepTextSelection } from '../dom/selection';
import { adaptBlocks, sanitizedElement } from '../html/sanitize';

const mergeFollowing = (el: Element, caret?: Range | null): void => {
  let next = el.nextSibling;
  while (next instanceof Element && next.localName === el.localName && (isList(el) || sameAttributes(el, next))) {
    if (caret?.startContainer.childNodes[caret.startOffset] === next) caret.setEnd(el, el.childNodes.length);
    el.append(...next.childNodes);
    next.remove();
    next = el.nextSibling;
  }
};

const normalizeList = (list: HTMLElement): void => {
  for (const child of [...list.childNodes]) {
    if (isIndentation(child)) child.remove();
    else if (child.nodeName !== 'LI') list.insertBefore(list.ownerDocument.createElement('li'), child).append(child);
  }
  if (!list.firstChild) list.remove();
};

const normalizeBlock = (root: HTMLElement, block: Element, schema: Schema): void => {
  if (isList(block)) mergeFollowing(block);
  let top = block;
  const marks: Element[] = [];
  const lists: HTMLElement[] = [];

  for (const el of [block, ...block.querySelectorAll('*')]) {
    if (!root.contains(el)) continue;
    const tag = el.localName;
    if (schema.atom?.read(el) || tag === 'br' || (schema.image && tag === 'img')) continue;

    const mark = schema.marks.get(tag);
    const format = mark ? undefined : schema.blocks.get(tag);
    const spec = mark ?? format;
    if (!spec) {
      if (schema.blocks.get('li')?.task?.owns(el)) continue;
      keepTextSelection(() => unwrap(el));
      continue;
    }

    let current = el;
    if (spec.tag !== tag) {
      current = sanitizedElement(el.ownerDocument, el, spec.tag, schema, mark);
      current.append(...el.childNodes);
      el.replaceWith(current);
      if (el === top) top = current;
    }
    format?.normalize?.(current, schema);
    if (isList(current)) {
      if (current !== top) mergeFollowing(current);
      lists.push(current);
    }

    if (mark && current !== top) {
      if (enclosingFormat(current.parentElement!, root, [spec.tag])) keepTextSelection(() => unwrap(current));
      else marks.push(current);
    }
  }

  // WebKit tracks text merges in a live range, but its visible selection can lag behind.
  const sel = getSelection();
  const normalizeText = (candidates: Element[]) => {
    const range = getRange(top, sel);
    const backward = range && isBackward(sel!, range);
    top.normalize();
    // Remove empty children before merging the outer marks and their inner runs.
    for (let i = candidates.length; i--;) {
      if (!candidates[i].firstChild) candidates[i].remove();
    }
    if (range) {
      if (backward) sel!.setBaseAndExtent(range.endContainer, range.endOffset, range.startContainer, range.startOffset);
      else sel!.setBaseAndExtent(range.startContainer, range.startOffset, range.endContainer, range.endOffset);
    }
  };
  normalizeText(marks);

  if (marks.length) {
    const range = getRange(top, sel);
    keepTextSelection(() => {
      for (const el of marks) mergeFollowing(el, range?.collapsed ? range : null);
    });
    normalizeText([]);
  }

  for (const list of lists) {
    if (root.contains(list)) normalizeList(list);
  }
};

export const normalize = (
  root: HTMLElement, schema: Schema, dirty: Set<Node | MutationRecord>, full: boolean, previousSelector: string | false,
): void => {
  full ||= !!previousSelector;
  for (const record of dirty) {
    if (record instanceof Comment && record.parentNode === root) record.remove();
    if (record instanceof MutationRecord) {
      const node = record.target as Text;
      // Only a break after a final newline was a caret placeholder before this edit.
      if (node.parentElement?.localName === 'pre' && record.oldValue?.endsWith('\n')) repairBreak(node, schema);
      schema.blocks.get('li')?.task?.label(node);
      dirty.delete(record);
    }
  }
  if (!full && !dirty.size) return;

  keepTextSelection(() => {
    if (previousSelector) adaptBlocks(root, schema, previousSelector);
    let rootChanged = full || dirty.has(root);
    if (rootChanged) wrapLooseContent(root, schema, undefined, dirty);
    const blocks = full ? [...root.children] : dirty;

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
