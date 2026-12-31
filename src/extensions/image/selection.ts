import type { EditorInstance, InsertImages } from '../../core/types';

function lockedElement(node: Node) {
  const el = node instanceof HTMLElement ? node : node.parentElement;
  if (el?.contentEditable === 'false') return el;
}

export function selection(root: HTMLElement, sel = root.ownerDocument.getSelection()): Range | undefined {
  const range = sel?.rangeCount === 1 && sel.getRangeAt(0);
  if (range && root.contains(range.commonAncestorContainer) &&
      !lockedElement(range.startContainer) && !lockedElement(range.endContainer)) return range;
}

// Firefox can refocus a blurred editor when normalization restores a stale selection.
export function clearBlurredSelection(root: HTMLElement, sel = root.ownerDocument.getSelection()) {
  if (root.ownerDocument.activeElement !== root && sel && selection(root, sel)) sel.removeAllRanges();
}

export function selectedImage(editor: EditorInstance, sel = editor.el?.ownerDocument.getSelection()): HTMLImageElement | undefined {
  const parent = sel?.anchorNode;
  if (!(parent instanceof Element) || !sel || parent !== sel.focusNode ||
      sel.rangeCount !== 1 || Math.abs(sel.anchorOffset - sel.focusOffset) !== 1) return;
  const node = parent.childNodes[Math.min(sel.anchorOffset, sel.focusOffset)];
  if (node instanceof HTMLImageElement && editor.el?.contains(node)) return node;
}

export function dropRange(root: HTMLElement, event: DragEvent): Range | undefined {
  const { ownerDocument: doc } = root;
  const { clientX: x, clientY: y } = event;
  const point = doc.caretPositionFromPoint?.(x, y);
  const range = point ? doc.createRange() : doc.caretRangeFromPoint?.(x, y);
  if (point && range) range.setStart(point.offsetNode, point.offset);
  if (!range || !root.contains(range.startContainer)) return;
  const locked = lockedElement(range.startContainer);
  if (locked) {
    range.setStartAfter(locked);
    range.collapse(true);
  }
  return range;
}

export function selectImage(image: Node) {
  const range = new Range();
  range.selectNode(image);
  const sel = getSelection();
  sel?.removeAllRanges();
  sel?.addRange(range);
}

export function insertAt(root: HTMLElement, range: Range, fragment: DocumentFragment, insert: InsertImages): void {
  const doc = root.ownerDocument;
  const sel = doc.getSelection();
  clearBlurredSelection(root, sel);
  const current = selection(root, sel);
  const focus = current === range || (!!current && current.compareBoundaryPoints(Range.START_TO_START, range) === 0 &&
    current.compareBoundaryPoints(Range.END_TO_END, range) === 0);
  const saved = current && !focus && current.cloneRange();
  const backward = saved && sel?.anchorNode === saved.endContainer && sel.anchorOffset === saved.endOffset;
  // A block join moves the surviving text out of its old parent, detaching live range boundaries.
  const trailing = saved && saved.collapsed && range.startContainer !== range.endContainer
    ? textBoundary(saved.startContainer, saved.startOffset) : null;
  if (!root.firstChild) range.setStart(root.appendChild(doc.createElement('p')), 0);
  insert(range, fragment, focus);
  if (!saved || !sel) return;
  if (trailing && root.contains(trailing.node)) {
    sel.collapse(trailing.node, Math.max(0, trailing.node.length - trailing.remaining));
    return;
  }
  // WebKit can leave the visible caret in the first half of a split text node.
  const { startContainer, startOffset, endContainer, endOffset } = saved;
  if (backward) sel.setBaseAndExtent(endContainer, endOffset, startContainer, startOffset);
  else sel.setBaseAndExtent(startContainer, startOffset, endContainer, endOffset);
}

function textBoundary(node: Node, offset: number) {
  while (offset && node instanceof Element) {
    node = node.childNodes[offset - 1];
    offset = node instanceof Text ? node.length : node.childNodes.length;
  }
  if (node instanceof Text) return { node, remaining: node.length - offset };
}
