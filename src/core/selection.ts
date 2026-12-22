import { parseHTMLDocument } from './html-parser';
import { historyFragment } from './sanitize';
import type { Schema } from './schema';

/** DOM boundary in the recorded document, including element offsets beside a line break. */
type Position = [path: number[], offset: number];

export type SelectionPath = [anchor: Position, focus: Position];

export const isBackward = (sel: Selection, range: Range): boolean =>
  !range.collapsed && sel.anchorNode === range.endContainer && sel.anchorOffset === range.endOffset;

export const getRange = (root: Node, sel = getSelection()): Range | null => {
  if (sel?.rangeCount !== 1) return null;
  const range = sel.getRangeAt(0);
  return root.contains(range.commonAncestorContainer) ? range : null;
};

export const childIndex = (node: Node): number =>
  Array.prototype.indexOf.call(node.parentNode!.childNodes, node);

export const clampPosition = (node: Node, offset: number): [Node, number] =>
  [node, Math.min(offset, node instanceof Text ? node.length : node.childNodes.length)];

export const setSelection = (
  sel: Selection, anchor: Node, anchorOffset: number, focus: Node, focusOffset: number,
): void => {
  if (sel.anchorNode !== anchor || sel.anchorOffset !== anchorOffset ||
      sel.focusNode !== focus || sel.focusOffset !== focusOffset) {
    sel.setBaseAndExtent(anchor, anchorOffset, focus, focusOffset);
  }
};

// Moving a text node resets any selection boundary inside it.
export const keepTextSelection = (mutate: () => void): void => {
  const sel = getSelection();
  if (!sel) return mutate();
  const { anchorNode, anchorOffset, focusNode, focusOffset } = sel;
  mutate();
  // The caret of an empty list item rests on the item itself.
  const emptyItem = !anchorOffset && !focusOffset && anchorNode === focusNode && anchorNode?.nodeName === 'LI';
  if ((emptyItem || (anchorNode instanceof Text && focusNode instanceof Text)) && anchorNode.isConnected && focusNode?.isConnected) {
    setSelection(sel, ...clampPosition(anchorNode, anchorOffset), ...clampPosition(focusNode, focusOffset));
  }
};

export const textBefore = (root: Node, node: Node, offset: number): string => {
  const range = new Range();
  range.setStart(root, 0);
  range.setEnd(node, offset);
  return range.toString();
};

export const collapseAfter = (node: Node): void => {
  getSelection()?.collapse(node.parentNode, childIndex(node) + 1);
};

export const collapseToEnd = (node: Node, beforeBreak = false): void => {
  let last = node;
  while (last.lastChild) {
    if (last.nodeName === 'A') return collapseAfter(last);
    last = last.lastChild;
  }

  const sel = getSelection();
  if (last instanceof Text) sel?.collapse(last, last.length);
  else if (last === node && last.nodeName !== 'BR') sel?.collapse(node, 0);
  // Empty blocks keep a placeholder break. Pasted breaks belong before the new caret.
  else sel?.collapse(last.parentNode, childIndex(last) + (beforeBreak ? 0 : 1));
};

const toPosition = (root: Node, node: Node, offset: number): Position => {
  const path: number[] = [];
  for (let current = node; current !== root; current = current.parentNode!) {
    path.push(childIndex(current));
  }
  return [path.reverse(), offset];
};

export const fromPosition = (root: Node, [path, offset]: Position): [Node, number] => {
  let node: Node = root;
  for (const index of path) {
    const child = node.childNodes.item(index);
    if (!child) return [node, node.childNodes.length];
    node = child;
  }
  return clampPosition(node, offset);
};

// Track element boundaries with a temporary node as disabled marks are unwrapped.
const remap = (html: string, position: Position, schema: Schema, selector: string): Position => {
  const body = parseHTMLDocument(html).body;
  const [node, offset] = fromPosition(body, position);
  const marker = { node: node instanceof Text ? node : node.insertBefore(new Text(), node.childNodes.item(offset)) };
  const fragment = historyFragment(body, schema, selector, marker);
  if (!fragment.contains(marker.node)) return position;
  const point = new Range();
  point.setStart(marker.node, node instanceof Text ? offset : 0);
  fragment.normalize();
  return toPosition(fragment, point.startContainer, point.startOffset);
};

export const saveSelection = (root: HTMLElement): SelectionPath | null => {
  const sel = getSelection();
  if (!sel || !getRange(root, sel)) return null;
  const { anchorNode, anchorOffset, focusNode, focusOffset } = sel;
  const anchor = toPosition(root, anchorNode!, anchorOffset);
  if (anchorNode !== focusNode) return [anchor, toPosition(root, focusNode!, focusOffset)];
  return [anchor, anchorOffset === focusOffset ? anchor : [anchor[0], focusOffset]];
};

export const restoreSelection = (
  root: HTMLElement, path: SelectionPath | null, schema: Schema, originalHTML?: string, selector?: string,
): void => {
  const sel = getSelection();
  if (!sel || !root.isConnected) return;
  if (!path) return collapseToEnd(root);
  const resolve = (pos: Position) =>
    fromPosition(root, originalHTML ? remap(originalHTML, pos, schema, selector!) : pos);
  const anchor = resolve(path[0]);
  setSelection(sel, ...anchor, ...(path[1] === path[0] ? anchor : resolve(path[1])));
};
