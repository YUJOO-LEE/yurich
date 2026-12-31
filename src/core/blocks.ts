import { blockSpec, canonicalSpec, isBlock, type Schema } from './schema';
import { isAtomic, isList, isListTag, renameElement, topLevelChild } from './dom';
import { isIndentation, liftListItems, liftQuote } from './lifting';
import { childIndex, clampPosition, collapseToEnd, isBackward } from './selection';
import { plainText } from './serialize';

const isTextBlock = (node: Node, schema: Schema): node is HTMLElement => {
  const spec = blockSpec(node, schema);
  return !!spec && !spec.structure && !isListTag(spec.tag);
};

export const innermostBlock = (node: Node | null, root: Node, schema: Schema): HTMLElement | null => {
  for (; node && node !== root; node = node.parentNode) {
    if (isTextBlock(node, schema)) return node;
  }
  return null;
};

const boundaryNode = (node: Node, offset: number): Node =>
  node instanceof Text ? node : node.childNodes[offset] ?? node.lastChild ?? node;

// An empty editor has no block for a block command to act on, so it gets one first
export const ensureBlock = (root: HTMLElement, range: Range): void => {
  if (root.firstChild) return;

  const p = document.createElement('p');
  p.append(document.createElement('br'));
  root.append(p);
  range.setStart(p, 0);
  range.collapse(true);
};

const withBlockSelection = (root: HTMLElement, schema: Schema, range: Range, edit: () => HTMLElement | null): void => {
  const selection = getSelection()!;

  // Keep expanded ranges attached to their selected side of a block boundary.
  const boundary = (node: Node, offset: number, after = offset > 0 && offset === node.childNodes.length) => {
    let adjacent: Node | null = node.childNodes[offset - Number(after)];
    // Track the rows themselves when changing the surrounding list.
    if (!range.collapsed && isList(adjacent)) adjacent = after ? adjacent.lastChild : adjacent.firstChild;
    return (): [Node, number] | null => {
      if (adjacent && root.contains(adjacent)) {
        const parent = adjacent.parentNode!;
        if (parent !== node && isBlock(adjacent, schema)) return [adjacent, after ? adjacent.childNodes.length : 0];
        if (parent !== node && adjacent.nodeName === 'BR' && parent.childNodes.length === 1) return [parent, 0];
        return [parent, childIndex(adjacent) + Number(after)];
      }
      if (node === root || !root.contains(node)) return null;
      return clampPosition(node, offset);
    };
  };

  const { startContainer, startOffset, endContainer, endOffset, collapsed } = range;
  const backward = isBackward(selection, range);
  const start = boundary(startContainer, startOffset);
  const end = collapsed ? start : boundary(endContainer, endOffset, true);
  const last = edit();
  if (!last) return;

  const anchor = backward ? end() : start();
  const focus = collapsed ? anchor : backward ? start() : end();
  if (anchor && focus) {
    selection.setBaseAndExtent(...anchor, ...focus);
  } else if (collapsed && startOffset === 0) selection.collapse(last, 0);
  else if (collapsed || !root.contains(selection.anchorNode) || selection.anchorNode === root) collapseToEnd(last, true);
};

export const enclosingFormat = (node: Node | null, root: Node, tags: string[]): HTMLElement | null => {
  for (; node && node !== root; node = node.parentElement) {
    if (node instanceof HTMLElement && tags.includes(node.localName) && !isAtomic(node)) return node;
  }
  return null;
};

export const prepareBackspaceLift = (root: HTMLElement, range: Range, schema: Schema): (() => HTMLElement | null) | null => {
  if (!range.collapsed || range.startContainer === root) return null;
  const { startContainer, startOffset } = range;
  if (startOffset && startContainer instanceof Text) return null;
  const right = startContainer.childNodes[startOffset];
  const format = enclosingFormat(startContainer, root, ['li', 'blockquote']);
  if (!format || !isBlock(format, schema)) return null;

  const start = right ?? startContainer;
  const quote = format.localName === 'blockquote';
  const child = topLevelChild(format, start);
  const boundary = quote && child && isBlock(child, schema) ? child : format;
  if (!right && startOffset !== 0) {
    const line = innermostBlock(start, root, schema);
    if (startOffset !== 1 || startContainer.firstChild?.nodeName !== 'BR' ||
        !line || line.textContent || line.querySelectorAll('br').length !== 1) return null;
  }

  for (let node: Node = start; node !== boundary; node = node.parentNode!) {
    let previous = node.previousSibling;
    const direct = node.parentNode === format;
    while (direct && previous && isIndentation(previous) &&
      (isBlock(node, schema) || (quote && /[\n\r]/.test(previous.textContent ?? '')))) previous = previous.previousSibling;
    if (previous) {
      if (quote && direct && isBlock(previous, schema)) break;
      return null;
    }
  }
  return quote ? () => liftQuote(format, new Set([child ?? format]), schema) : () => liftListItems([format], schema, true);
};

const liftSelectedQuotes = (blocks: HTMLElement[], root: HTMLElement, range: Range, schema: Schema): HTMLElement | null => {
  const quotes = new Map<HTMLElement, Set<Node>>();
  for (const block of blocks) {
    const quote = enclosingFormat(block, root, ['blockquote']);
    if (!quote) continue;
    let lines = quotes.get(quote);
    if (!lines) quotes.set(quote, lines = new Set());
    const target = block === quote && range.collapsed ? boundaryNode(range.startContainer, range.startOffset) : block;
    const child = topLevelChild(quote, target);
    if (child) lines.add(child);
  }

  if (!range.collapsed) {
    for (const [quote, lines] of quotes) {
      for (const child of quote.childNodes) {
        if (!isBlock(child, schema) && !isIndentation(child) && range.intersectsNode(child) &&
            (range.endContainer !== child || range.endOffset !== 0)) lines.add(child);
      }
    }
  }
  let last: HTMLElement | null = null;
  for (const [quote, lines] of quotes) last = liftQuote(quote, lines, schema) ?? last;
  return last;
};

export const selectedTargets = (root: HTMLElement, range: Range, schema: Schema, list = false): HTMLElement[] => {
  let start = boundaryNode(range.startContainer, range.startOffset);
  if (list && !range.collapsed) {
    if (range.startContainer.nodeValue?.length === range.startOffset && isList(start.nextSibling)) start = start.nextSibling;
    if (isList(start)) start = start.firstChild ?? start;
  }
  const first = innermostBlock(start, root, schema);
  if (!first) return [];
  const last = !range.collapsed && !(range.commonAncestorContainer instanceof Text) &&
    innermostBlock(boundaryNode(range.endContainer, range.endOffset), root, schema);
  const blocks = !last || first === last ? [first] :
    [...root.querySelectorAll<HTMLElement>(schema.blockSelector)].filter(el =>
      isTextBlock(el, schema) && !el.querySelector(schema.blockSelector) && range.intersectsNode(el));

  // A triple click can end at the beginning of the next line.
  if (blocks.length > 1 && !plainText(blocks[blocks.length - 1], schema, range)) blocks.pop();
  if (!list) return blocks;
  // A parent selected along with its children carries the nested list with it.
  return [...new Set(blocks.map(block => {
    let target = block;
    for (let node = block; node !== root; node = node.parentElement!) {
      if (node.localName !== 'li') continue;
      target = node;
      if (node.parentNode!.contains(start)) break;
    }
    return target;
  }))];
};

const matchesBlock = (block: HTMLElement, tag: string, root: HTMLElement, list: boolean): boolean => {
  if (list) return block.localName === 'li' &&
    (block.dataset.checked ? 'task' : block.parentElement?.localName) === tag;
  return tag === 'blockquote' ? !!enclosingFormat(block, root, [tag]) : block.localName === tag;
};

const changeBlock = (block: HTMLElement, tag: string, list: boolean) => {
  const parent = block.parentElement;
  if (block.localName === 'li' && isList(parent)) {
    // Only the first converted block can split an existing parent.
    if (!block.previousSibling) parent.before(block);
    else {
      if (block.nextSibling) {
        const tail = parent.cloneNode(false) as HTMLElement;
        while (block.nextSibling) tail.append(block.nextSibling);
        parent.after(tail);
      }
      parent.after(block);
    }
    if (!parent.firstChild) parent.remove();
  }
  if (!list) return renameElement(block, tag);
  const item = block.localName === 'li' ? block : renameElement(block, 'li');
  if (tag === 'task') item.dataset.checked = 'false';
  else delete item.dataset.checked;
  const wrapper = block.ownerDocument.createElement(tag === 'task' ? 'ul' : tag);
  item.replaceWith(wrapper);
  wrapper.append(item);
  return item;
};

export const setBlock = (root: HTMLElement, range: Range, schema: Schema, tag: string, mode?: 'toggle' | 'list'): void => {
  const list = mode === 'list';
  const task = list && tag === 'task';
  const spec = canonicalSpec(schema.blocks, task ? 'li' : tag);
  if (!spec || spec.structure || tag === 'li') return;
  if (task ? !spec.taskInput : list !== isListTag(tag)) return;
  ensureBlock(root, range);
  const blocks = selectedTargets(root, range, schema, list);
  const turnOff = mode && blocks.every(block => matchesBlock(block, tag, root, list));
  const target = turnOff ? 'p' : tag;

  withBlockSelection(root, schema, range, () => {
    if (turnOff && list) return liftListItems(blocks, schema, range.collapsed);
    if (turnOff && tag === 'blockquote') return liftSelectedQuotes(blocks, root, range, schema);
    let last: HTMLElement | null = null;
    for (const block of blocks) {
      last = matchesBlock(block, target, root, list) ? block : changeBlock(block, target, list);
    }
    return last;
  });
};

export const isBlockActive = (root: HTMLElement, range: Range, schema: Schema, tag: string, list = false): boolean => {
  const blocks = selectedTargets(root, range, schema, list);
  return blocks.length > 0 && blocks.every(block => matchesBlock(block, tag, root, list));
};

export const setBlockStyle = (root: HTMLElement, range: Range, schema: Schema, property: string, value: string): void => {
  if (!schema.blockStyles.get(property)?.has(value)) return;

  ensureBlock(root, range);
  for (const block of selectedTargets(root, range, schema)) {
    block.style.setProperty(property, value);
  }
};
