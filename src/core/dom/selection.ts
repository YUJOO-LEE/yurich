import { parseHTMLDocument } from '../html/parser';
import { isAtomic } from './nodes';
import { historyFragment } from '../html/sanitize';
import type { Schema } from '../document/schema';
import type { plainText } from '../document/serialize';

// Keep the DOM masks available without reading browser globals during SSR.
export const SHOW_ELEMENT: typeof NodeFilter.SHOW_ELEMENT = 1;
export const SHOW_TEXT: typeof NodeFilter.SHOW_TEXT = 4;

/** DOM boundary in the recorded document, including element offsets beside a line break. */
type Position = [path: number[], offset: number];

export type SelectionPath = [anchor: Position, focus: Position];

export const isBackward = (sel: Selection, range: Range): boolean =>
  !range.collapsed && sel.anchorNode === range.endContainer && sel.anchorOffset === range.endOffset;

export type InputRange = Range & {
  cells?: (read: typeof plainText, schema: Schema, image?: string) => string;
};

export const getRange = (root: Node, sel = getSelection(), editing?: boolean): InputRange | null => {
  if (sel?.rangeCount !== 1) return null;
  const range = sel.getRangeAt(0);
  if (editing && (isAtomic(range.startContainer) || isAtomic(range.endContainer))) return null;
  return root.contains(range.commonAncestorContainer) ? range : null;
};

// Start in the first selected block or text node, skipping any children before the selection.
export function selectedNodes<T extends Node>(
  root: Node, range: Range, first: Node, mask: number, select: (node: Node) => T | undefined,
): T[] {
  const walker = document.createTreeWalker(root, mask);
  const nodes: T[] = [];
  walker.currentNode = first;
  for (let node: Node | null = first; node; node = walker.nextNode()) {
    if (!range.intersectsNode(node)) {
      if (range.comparePoint(node, 0) > 0) break;
      continue;
    }
    const target = select(node);
    if (!target) continue;
    // A mark can split the start text while we walk it.
    if (target !== node) walker.currentNode = target;
    nodes.push(target);
  }
  return nodes;
}

const positions = new WeakMap<Node, number>();
export const childIndex = (node: Node): number => {
  const siblings = node.parentNode!.childNodes;
  let index = positions.get(node) ?? 0;
  if (siblings[index] !== node) positions.set(node, index = Array.prototype.indexOf.call(siblings, node));
  return index;
};

export const clampPosition = (node: Node, offset: number): [Node, number] =>
  [node, Math.min(offset, node instanceof Text ? node.length : node.childNodes.length)];

// Moving a text node resets any selection boundary inside it.
export const keepTextSelection = (root: Node, mutate: () => void): void => {
  const sel = getSelection();
  if (!sel) return mutate();
  const { anchorNode, anchorOffset, focusNode, focusOffset } = sel;
  mutate();
  if (!root.contains(anchorNode) || !root.contains(focusNode)) return;
  // The caret of an empty list item rests on the item itself.
  if (anchorNode === focusNode && anchorNode?.nodeName === 'LI' && !anchorOffset && !focusOffset) {
    sel.collapse(anchorNode, anchorNode.firstChild?.nodeName === 'INPUT' ? 1 : 0);
  } else if (anchorNode instanceof Text && focusNode instanceof Text) {
    sel.setBaseAndExtent(...clampPosition(anchorNode, anchorOffset), ...clampPosition(focusNode, focusOffset));
  }
};

// Visit link boundaries in document order without rescanning each prefix.
export const textOffset = (root: Node) => {
  const range = new Range();
  range.setStart(root, 0);
  let length = 0;
  return (node: Node, offset = node.childNodes.length): number => {
    range.setEnd(node, offset);
    length += range.toString().length;
    range.collapse(false);
    return length;
  };
};

export const collapseAfter = (node: Node, offset = 1): void => {
  getSelection()?.collapse(node.parentNode, childIndex(node) + offset);
};

export const collapseToEnd = (node: Node, beforeBreak = false): void => {
  let last = node;
  while (last.lastChild) {
    if (last.nodeName === 'A' || isAtomic(last)) return collapseAfter(last);
    last = last.lastChild;
  }

  // A lone break inside an empty block is a placeholder. A directly inserted break is content.
  if (last.nodeName === 'BR') collapseAfter(last, beforeBreak || (!last.previousSibling && last !== node) ? 0 : 1);
  else if (last.nodeName === 'IMG' || isAtomic(last)) collapseAfter(last);
  else getSelection()?.collapse(last, last.nodeValue?.length);
};

const toPosition = (root: Node, node: Node, offset: number): Position => {
  const path: number[] = [];
  for (; node !== root; node = node.parentNode!) path.push(childIndex(node));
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
  const sel = getSelection()!;
  if (!getRange(root, sel)) return null;
  const { anchorNode, anchorOffset, focusNode, focusOffset } = sel;
  const anchor = toPosition(root, anchorNode!, anchorOffset);
  // Reading Selection.isCollapsed can force layout after a DOM edit.
  const collapsed = anchorNode === focusNode && anchorOffset === focusOffset;
  return [anchor, collapsed ? anchor : toPosition(root, focusNode!, focusOffset)];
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
  sel.setBaseAndExtent(...anchor, ...(path[1] === path[0] ? anchor : resolve(path[1])));
};
