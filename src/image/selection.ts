import type { EditorInstance } from '../core/types';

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
