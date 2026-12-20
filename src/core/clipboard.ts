import { ensureBlock, enclosingFormat, innermostBlock } from './blocks';
import { endsBlock, isBlock, type Schema } from './schema';
import { topLevelChild, unwrap } from './dom';
import { wrapLooseContent } from './normalize';
import { parseHTML } from './sanitize';
import { collapseToEnd } from './selection';

const insertInline = (range: Range, fragment: DocumentFragment, schema: Schema): void => {
  const parent = range.commonAncestorContainer;
  const last = fragment.lastChild;
  // Deleting across sibling blocks leaves the range between the two surviving halves.
  const left = innermostBlock(range.startContainer, parent, schema);
  const right = innermostBlock(range.endContainer, parent, schema);
  range.deleteContents();
  if (left) {
    range.selectNodeContents(left);
    range.collapse(false);
    if (right && left.parentNode === right.parentNode && !right.querySelector(schema.blockSelector) &&
        right.localName !== 'pre' && left.localName !== 'pre') {
      left.append(...right.childNodes);
      right.remove();
    }
  }

  if (!last) return;
  range.insertNode(fragment);

  // The browser's <br> that kept the empty line open is stale once content precedes it
  const next = last.nextSibling;
  if (last.nodeName === 'BR') {
    last.parentNode!.normalize();
    if (endsBlock(last, schema)) last.after(last.cloneNode());
  } else if (next?.nodeName === 'BR' && !next.nextSibling) next.remove();

  collapseToEnd(last);
};

export const insertHTML = (root: HTMLElement, range: Range, schema: Schema, html: string): void => {
  const fragment = parseHTML(html, schema);
  // A single copied paragraph is meant to join the current line, not split it
  const only = fragment.firstChild;
  if (only instanceof HTMLParagraphElement && !only.nextSibling && !only.querySelector(schema.blockSelector)) {
    unwrap(only);
  }

  if (!fragment.firstChild) return;
  if (!fragment.querySelector(schema.blockSelector)) {
    ensureBlock(root, range);
    return insertInline(range, fragment, schema);
  }

  // Split the current block around the inserted blocks.
  range.deleteContents();
  const top = topLevelChild(root, range.startContainer);
  if (!top || !isBlock(top, schema)) return insertInline(range, fragment, schema);

  wrapLooseContent(fragment, schema);
  const last = fragment.lastChild!;
  range.setEnd(top, top.childNodes.length);
  const tail = top.cloneNode(false) as HTMLElement;
  tail.append(range.extractContents());
  top.after(fragment, tail);
  for (const part of [top, tail]) {
    if (!part.textContent?.trim()) part.remove();
  }
  collapseToEnd(last);
};

export const insertText = (root: HTMLElement, range: Range, schema: Schema, text: string, requireSelection = false): void => {
  if (range.collapsed && (requireSelection || !text)) return;
  const parent = range.commonAncestorContainer;
  if (parent instanceof Text && !/[\r\n]/.test(text)) {
    const start = range.startOffset;
    parent.replaceData(start, range.endOffset - start, text);
    getSelection()?.collapse(parent, start + text.length);
    return;
  }
  ensureBlock(root, range);
  const fragment = document.createDocumentFragment();
  if (enclosingFormat(range.startContainer, root, 'pre')) {
    fragment.append(text);
  } else {
    // Outside <pre> a raw newline renders as a space
    text.split(/\r\n?|\n/).forEach((line, index) => {
      if (index > 0) fragment.append(document.createElement('br'));
      if (line) fragment.append(line);
    });
  }

  insertInline(range, fragment, schema);
};
