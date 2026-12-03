/** DOM boundary in the recorded document, including element offsets beside a line break. */
type Position = [path: number[], offset: number];

export type SelectionPath = { anchor: Position; focus: Position };

export const getRange = (root: HTMLElement): Range | null => {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const range = sel.getRangeAt(0);
  return root.contains(range.commonAncestorContainer) ? range : null;
};

export const selectRange = (range: Range): void => {
  const sel = window.getSelection();
  if (!sel) return;
  sel.removeAllRanges();
  sel.addRange(range);
};

export const selectTextNodes = (first: Text, last: Text): void => {
  const range = document.createRange();
  range.setStart(first, 0);
  range.setEnd(last, last.length);
  selectRange(range);
};

export const collapseToEnd = (node: Node): void => {
  let deepest = node;
  while (deepest.lastChild) deepest = deepest.lastChild;

  const range = document.createRange();
  // A caret inside a text node survives normalization; one between elements does not
  if (deepest.nodeType === Node.TEXT_NODE) {
    range.setStart(deepest, (deepest as Text).length);
  } else if (deepest === node) {
    range.setStart(node, 0);
  } else {
    range.setStartAfter(deepest);
  }
  range.collapse(true);
  selectRange(range);
};

export const collapseInside = (block: Node): void => {
  let deepest = block;
  while (deepest.lastChild) deepest = deepest.lastChild;

  const sel = window.getSelection();
  if (deepest.nodeType === Node.TEXT_NODE) {
    sel?.collapse(deepest, (deepest as Text).length);
  } else if (deepest === block) {
    sel?.collapse(block, 0);
  } else {
    // In front of the placeholder <br>: behind it the next character would start a second line
    sel?.collapse(deepest.parentNode, Array.prototype.indexOf.call(deepest.parentNode!.childNodes, deepest));
  }
};

const toPosition = (root: HTMLElement, node: Node, offset: number): Position => {
  const path: number[] = [];
  for (let current = node; current !== root; current = current.parentNode!) {
    path.push(Array.prototype.indexOf.call(current.parentNode!.childNodes, current));
  }
  return [path.reverse(), offset];
};

const fromPosition = (root: Node, [path, offset]: Position): [Node, number] => {
  let node: Node = root;
  for (const index of path) {
    const child = node.childNodes.item(index);
    if (!child) return [node, node.childNodes.length];
    node = child;
  }
  const length = node.nodeType === Node.TEXT_NODE ? (node as Text).length : node.childNodes.length;
  return [node, Math.min(offset, length)];
};

const sameChildren = (a: Node, b: Node): boolean => {
  let left = a.firstChild;
  let right = b.firstChild;
  while (left && right) {
    if (left.nodeName !== right.nodeName || left.nodeValue !== right.nodeValue || !sameChildren(left, right)) return false;
    left = left.nextSibling;
    right = right.nextSibling;
  }
  return left === right;
};

// A history snapshot can be sanitized with a different schema. Resolve the exact
// boundary in the original markup, then map its text and soft-break offset to the new tree.
const remapPosition = (original: DocumentFragment, root: HTMLElement, position: Position): [Node, number] => {
  const [node, offset] = fromPosition(original, position);
  const range = document.createRange();
  range.setStart(original, 0);
  range.setEnd(node, offset);
  const prefix = range.cloneContents();
  let remaining = (prefix.textContent?.length ?? 0) + prefix.querySelectorAll('br').length;
  const forward = node.nodeType === Node.TEXT_NODE ? offset === 0 : offset < node.childNodes.length;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode: leaf => leaf.nodeType === Node.TEXT_NODE || leaf.nodeName === 'BR'
      ? NodeFilter.FILTER_ACCEPT
      : NodeFilter.FILTER_SKIP,
  });
  let end: [Node, number] = [root, 0];
  for (let leaf = walker.nextNode(); leaf; leaf = walker.nextNode()) {
    if (leaf.nodeType === Node.TEXT_NODE) {
      const length = (leaf as Text).length;
      if (remaining < length || (remaining === length && !forward)) return [leaf, remaining];
      remaining -= length;
      end = [leaf, length];
    } else {
      const parent = leaf.parentNode!;
      const index = Array.prototype.indexOf.call(parent.childNodes, leaf);
      if (remaining === 0) return [parent, index];
      remaining--;
      end = [parent, index + 1];
      if (remaining === 0 && !forward) return end;
    }
  }
  return end;
};

export const saveSelection = (root: HTMLElement): SelectionPath | null => {
  const sel = window.getSelection();
  if (!sel?.anchorNode || !sel.focusNode) return null;
  if (!root.contains(sel.anchorNode) || !root.contains(sel.focusNode)) return null;
  const anchor = toPosition(root, sel.anchorNode, sel.anchorOffset);
  return { anchor, focus: sel.isCollapsed ? anchor : toPosition(root, sel.focusNode, sel.focusOffset) };
};

export const restoreSelection = (root: HTMLElement, path: SelectionPath | null, originalHTML?: string): void => {
  const sel = window.getSelection();
  if (!sel || !root.isConnected) return;
  if (!path) {
    collapseToEnd(root);
    return;
  }
  if (originalHTML !== undefined) {
    const original = root.ownerDocument.createElement('template');
    original.innerHTML = originalHTML;
    if (!sameChildren(original.content, root)) {
      const anchor = remapPosition(original.content, root, path.anchor);
      const focus = path.focus === path.anchor ? anchor : remapPosition(original.content, root, path.focus);
      sel.setBaseAndExtent(...anchor, ...focus);
      return;
    }
  }
  sel.setBaseAndExtent(...fromPosition(root, path.anchor), ...fromPosition(root, path.focus));
};
