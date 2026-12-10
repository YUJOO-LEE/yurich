import type { Schema } from './schema';
import { isBlock } from './schema';
import { isList, keepTextSelection, renameElement, sameAttributes, unwrap } from './dom';
import { sanitizeStyle } from './html-policy';

export const wrapLooseContent = (parent: Node, schema: Schema): HTMLElement[] => {
  const created: HTMLElement[] = [];
  let hasBlock = false;
  const run: Node[] = [];
  const flush = (): void => {
    if (run.length === 0) return;
    const hasContent = run.some(node => node.nodeType === Node.ELEMENT_NODE || node.textContent?.trim());
    // Whitespace between blocks is source formatting; whitespace on its own is what the user typed
    if (hasContent || !hasBlock) {
      const p = (parent.ownerDocument ?? document).createElement('p');
      parent.insertBefore(p, run[0]);
      p.append(...run);
      created.push(p);
    } else {
      run.forEach(node => parent.removeChild(node));
    }
    run.length = 0;
  };

  for (let child = parent.firstChild; child;) {
    const next = child.nextSibling;
    if (isBlock(child, schema)) {
      hasBlock = true;
      flush();
    } else if (child.nodeType === Node.ELEMENT_NODE || child.nodeType === Node.TEXT_NODE) run.push(child);
    else parent.removeChild(child);
    child = next;
  }
  flush();

  return created;
};

const mergeFollowingLists = (list: Element): void => {
  let next = list.nextSibling;
  while (next instanceof Element && next.localName === list.localName) {
    list.append(...next.childNodes);
    next.remove();
    next = list.nextSibling;
  }
};

const normalizeList = (list: HTMLElement): void => {
  for (const child of Array.from(list.childNodes)) {
    if (child instanceof Element && child.localName === 'li') continue;
    if (child.nodeType === Node.TEXT_NODE && !child.textContent?.trim()) {
      child.remove();
      continue;
    }
    const li = list.ownerDocument.createElement('li');
    child.replaceWith(li);
    li.append(child);
  }

  if (list.children.length === 0) {
    list.remove();
    return;
  }
  mergeFollowingLists(list);
};

const normalizeBlock = (root: HTMLElement, block: Element, schema: Schema): void => {
  let top = block;
  const marks: Element[] = [];
  let lists: HTMLElement[] | undefined;

  for (const el of [block, ...block.querySelectorAll('*')]) {
    if (!root.contains(el)) continue;
    const tag = el.localName;
    if (tag === 'br') continue;

    const mark = schema.marks.get(tag);
    const spec = mark ?? schema.blocks.get(tag);
    if (!spec) {
      unwrap(el);
      continue;
    }

    let current = el;
    if (spec.tag !== tag) {
      const style = !mark && sanitizeStyle(el.getAttribute('style'), schema.blockStyles);
      const attrs = mark ? schema.markAttributes(el, mark) : [];
      if (style) attrs.push(['style', style]);
      current = renameElement(el, spec.tag, attrs);
    }
    if (el === top) top = current;
    if ((spec.tag === 'ul' || spec.tag === 'ol') && current instanceof HTMLElement) (lists ??= []).push(current);

    if (mark && current.childNodes.length === 0) current.remove();
    else if (mark) {
      const outer = current.parentElement?.closest(spec.tag);
      if (outer && outer !== root && root.contains(outer)) unwrap(current);
      else if (current !== top) marks.push(current);
    }
  }

  // Empty text nodes left by the edits above would keep neighbouring marks apart
  top.normalize();

  let merged = false;
  for (const el of marks) {
    if (!top.contains(el)) continue;
    let next = el.nextSibling;
    while (next instanceof Element && next.localName === el.localName && sameAttributes(el, next)) {
      el.append(...next.childNodes);
      next.remove();
      merged = true;
      next = el.nextSibling;
    }
  }
  if (merged) top.normalize();

  if (lists) {
    for (const list of lists) {
      if (top.contains(list) && root.contains(list)) normalizeList(list);
    }
  }
};

export const normalize = (root: HTMLElement, schema: Schema, dirty?: Iterable<Node>, rootChanged = true): void => {
  keepTextSelection(() => {
    const wrapped = rootChanged ? wrapLooseContent(root, schema) : [];
    const blocks = dirty ? [...wrapped, ...dirty] : Array.from(root.children);

    for (const block of blocks) {
      if (!(block instanceof Element) || block.parentNode !== root) continue;
      normalizeBlock(root, block, schema);
      rootChanged ||= block.parentNode !== root;
    }

    // A block removed between two lists leaves them adjacent without either being edited
    if (!rootChanged) return;
    for (let child = root.firstElementChild; child; child = child.nextElementSibling) {
      if (isList(child)) mergeFollowingLists(child);
    }
  });
};
