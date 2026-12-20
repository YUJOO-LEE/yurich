import type { Schema } from './schema';
import { isBlock } from './schema';
import { isList, sameAttributes, unwrap } from './dom';
import { getRange, keepTextSelection, setSelection } from './selection';
import { sanitizedElement } from './sanitize';

export const wrapLooseContent = (parent: Node, schema: Schema): HTMLElement[] => {
  const created: HTMLElement[] = [];
  let hasBlock = false;
  const run: ChildNode[] = [];
  const flush = (): void => {
    if (run.length === 0) return;
    const hasContent = run.some(node => node instanceof Element || node.textContent?.trim());
    // Whitespace between blocks is source formatting; whitespace on its own is what the user typed
    if (hasContent || !hasBlock) {
      const p = (parent.ownerDocument ?? document).createElement('p');
      parent.insertBefore(p, run[0]);
      p.append(...run);
      created.push(p);
    } else {
      for (const node of run) node.remove();
    }
    run.length = 0;
  };

  for (let child = parent.firstChild; child;) {
    const next = child.nextSibling;
    if (isBlock(child, schema)) {
      hasBlock = true;
      flush();
    } else if (child instanceof Element || child instanceof Text) run.push(child);
    else child.remove();
    child = next;
  }
  flush();

  return created;
};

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
      unwrap(el);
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
    top.normalize();
    // Remove empty children before merging the outer marks and their inner runs.
    for (let i = candidates.length - 1; i >= 0; i--) {
      if (!candidates[i].firstChild) candidates[i].remove();
    }
    if (range && sel) setSelection(sel, range.startContainer, range.startOffset, range.endContainer, range.endOffset);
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
      if (isList(child)) mergeFollowing(child);
    }
  });
};
