import { isAtomic } from '../dom/nodes';
import { enclosingFormat } from '../formatting/blocks';
import { isAllowedURL } from '../html/policy';
import { isolatePiece, wrapMark } from '../formatting/marks';
import { fromPosition, saveSelection, textOffset } from '../dom/selection';
import type { MarkSpec } from '../types';

const excluded = ['a', 'code', 'pre'];
const urls = /(?:^|[\s\0([{（])((?:https?:\/\/|mailto:)[^\s\0<>"']+)/gi;
const atCaret = new RegExp(urls.source + '$', 'i');

export const address = (token: string): string => {
  const openers = '([{（';
  const closers = ')]}）';
  let end = token.length;
  const excess: Record<string, number> = {};
  while (end) {
    const last = token[end - 1];
    const index = closers.indexOf(last);
    if (index >= 0) {
      excess[last] ??= token.split(last).length - token.split(openers[index]).length;
      if (excess[last]-- <= 0) break;
    } else if (!/[.,!?;:，。！？、；：…]/.test(last)) break;
    end--;
  }
  const href = token.slice(0, end);
  return isAllowedURL('href', href) ? href : '';
};

export const selectedFormats = (root: HTMLElement, range: Range, tags = excluded): Element[] => {
  const scope = range.commonAncestorContainer;
  const parent = enclosingFormat(scope, root, tags);
  if (parent) return [parent];
  return !range.collapsed && scope instanceof Element
    ? [...scope.querySelectorAll(tags.join())].filter(node => range.intersectsNode(node)) : [];
};

const wrap = (node: Text, start: number, href: string, spec: MarkSpec): Text => {
  const target = isolatePiece(node, start, start + href.length);
  wrapMark(target, spec, { href });
  return target;
};

// Capture the typed token before Enter moves the caret into the following block.
export const typedLink = (root: HTMLElement, range: Range, spec: MarkSpec, space: boolean, unlinked?: number[]): (() => void) | undefined => {
  const node = range.startContainer;
  if (!range.collapsed || !(node instanceof Text) || !node.data.includes(':')) return;
  const end = range.startOffset - Number(space);
  const token = atCaret.exec(node.data.slice(0, end))?.[1];
  if (!token || enclosingFormat(node, root, excluded)) return;
  const href = address(token);
  if (!href || unlinked?.includes(textOffset(root)(node, end))) return;
  const start = end - token.length;
  // Chromium and WebKit can move the original text node to the right of a split.
  const split = !space && saveSelection(root);
  return () => {
    const target = split ? fromPosition(root, split[0])[0] : node;
    if (!(target instanceof Text) || !target.data.startsWith(href, start)) return;
    const linked = wrap(target, start, href, spec);
    if (space) getSelection()?.collapse(linked.parentNode!.nextSibling, token.length - href.length + 1);
  };
};

// Walk the original text backwards so each wrap leaves earlier offsets intact.
export const linkFragment = (text: string, runs: [ChildNode, number][], end: number, spec: MarkSpec): void => {
  let index = runs.length - 1;
  for (const match of [...text.matchAll(urls)].reverse()) {
    const stop = match.index! + match[0].length;
    if (stop > end) continue;
    const start = stop - match[1].length;
    while (runs[index][1] > start) index--;
    const [node, offset] = runs[index];
    // A URL split across inline marks must never link just its first part.
    if (!(node instanceof Text) || stop > offset + node.length ||
        isAtomic(node) || enclosingFormat(node, document, excluded)) continue;
    const href = address(match[1]);
    if (href) wrap(node, start - offset, href, spec);
  }
};
