import type { EditorInstance } from '../types';
import { blockSpec, canonicalSpec, isBlock, type Schema } from '../document/schema';
import { isIndentation, isAtomic, isList, isListTag, wrapBlock, partsOf, renameElement, topLevelChild } from '../dom/nodes';
import { liftListItems, liftQuote } from './lifting';
import { childIndex, clampPosition, collapseToEnd, isBackward, selectedNodes, SHOW_ELEMENT } from '../dom/selection';
import { plainText } from '../document/serialize';

export const isTextBlock = (node: Node, schema: Schema): node is HTMLElement => {
  const spec = blockSpec(node, schema);
  return !!spec && !spec.structure && !isListTag(spec.tag);
};

export const innermostBlock = (node: Node | null, root: Node, schema: Schema): HTMLElement | null => {
  for (; node && node !== root; node = node.parentElement) {
    if (isTextBlock(node, schema)) return node;
  }
  return null;
};

const boundaryNode = (node: Node, offset: number): Node =>
  node instanceof Text ? node : node.childNodes[offset] ?? node.lastChild ?? node;

export const emptyParagraph = () => {
  const p = document.createElement('p');
  p.append(document.createElement('br'));
  return p;
};

export const ensureBlock = (root: HTMLElement, range: Range): void => {
  if (root.firstChild) return;
  const p = emptyParagraph();
  root.append(p);
  range.setStart(p, 0);
  range.collapse(true);
};

const withBlockSelection = (root: HTMLElement, schema: Schema, range: Range, edit: () => HTMLElement | null): void => {
  const selection = getSelection()!;

  // Track the content that moves when a block or its list wrapper is replaced.
  const boundary = (node: Node, offset: number, after = offset > 0 && offset === node.childNodes.length) => {
    let adjacent: Node | null = node.childNodes[offset - Number(after)];
    while (adjacent?.firstChild && isBlock(adjacent, schema)) {
      adjacent = after ? adjacent.lastChild : adjacent.firstChild;
    }
    return (): [Node, number] | null => {
      if (adjacent && root.contains(adjacent)) {
        const parent = adjacent.parentNode!;
        if (collapsed && adjacent.nodeName === 'BR' && parent.childNodes.length === 1) return [parent, 0];
        return [parent, childIndex(adjacent) + Number(after)];
      }
      if ((collapsed && node === root) || !root.contains(node)) return null;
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
    if (!(node instanceof HTMLElement)) continue;
    if (node.localName === 'table') return null;
    if (tags.includes(node.localName) && !isAtomic(node)) return node;
  }
  return null;
};

export const liftBlock = (editor: EditorInstance, schema: Schema, event: Event, range: Range): void => {
  const root = editor.el!;
  const { startContainer, startOffset } = range;
  if (!range.collapsed || (startOffset && startContainer instanceof Text)) return;
  const format = enclosingFormat(startContainer, root, ['li', 'blockquote']);
  if (!format || !isBlock(format, schema)) return;

  const right = startContainer.childNodes[startOffset];
  const start = right ?? startContainer;
  const quote = format.localName === 'blockquote';
  const child = quote && topLevelChild(format, start);
  const boundary = child && isBlock(child, schema) ? child : format;
  if (!right && startOffset) {
    const line = innermostBlock(start, root, schema);
    if (startOffset !== 1 || startContainer.firstChild?.nodeName !== 'BR' ||
        !line || line.textContent || line.querySelectorAll('br').length !== 1) return;
  }

  for (let node: Node = start; node !== boundary; node = node.parentNode!) {
    let previous = node.previousSibling;
    const direct = node.parentNode === format;
    while (direct && previous && isIndentation(previous) &&
      (isBlock(node, schema) || (quote && /[\n\r]/.test(previous.textContent ?? '')))) previous = previous.previousSibling;
    if (previous) {
      if (quote && direct && isBlock(previous, schema)) break;
      return;
    }
  }
  event.preventDefault();
  editor.change(() => {
    const line = quote ? liftQuote(format, node => node === child, schema) : liftListItems([format], schema, true);
    if (line) getSelection()?.collapse(line.contains(startContainer) ? startContainer : line, 0);
  });
};

const selectedInline = (child: Node, range: Range, schema: Schema) =>
  !isBlock(child, schema) && child.nodeName !== 'INPUT' && !isIndentation(child) && range.intersectsNode(child) &&
  (range.endContainer !== child || range.endOffset !== 0);

const liftSelectedQuotes = (blocks: HTMLElement[], root: HTMLElement, range: Range, schema: Schema): HTMLElement | null => {
  const quotes = new Set<HTMLElement>();
  const lines = new Set<Node>();
  for (const block of blocks) {
    const quote = enclosingFormat(block, root, ['blockquote'])!;
    quotes.add(quote);
    const target = block === quote && range.collapsed ? boundaryNode(range.startContainer, range.startOffset) : block;
    const child = topLevelChild(quote, target);
    if (child) lines.add(child);
  }

  const selected = (node: Node) => lines.has(node) || (!range.collapsed && selectedInline(node, range, schema));
  let last: HTMLElement | null = null;
  for (const quote of quotes) last = liftQuote(quote, selected, schema) ?? last;
  return last;
};

export const selectedTargets = (root: HTMLElement, range: Range, schema: Schema, list = false): HTMLElement[] => {
  let start = boundaryNode(range.startContainer, range.startOffset);
  if (!range.collapsed) {
    if (range.startContainer.nodeValue?.length === range.startOffset && isList(start.nextSibling)) start = start.nextSibling;
    if (isList(start)) start = start.firstChild ?? start;
  }
  const first = innermostBlock(start, root, schema);
  if (!first && range.collapsed) return [];
  const single = first && (range.collapsed || range.commonAncestorContainer instanceof Text ||
    first === innermostBlock(range.endContainer, root, schema));
  const blocks = single ? [first] :
    selectedNodes(root, range, first ?? start, SHOW_ELEMENT, node => {
      if (!isTextBlock(node, schema)) return;
      if ((list && node.localName === 'li') || !node.querySelector(schema.blockSelector)) return node;
      if (!list && [...node.childNodes].some(child => selectedInline(child, range, schema))) return node;
    });

  // A triple click can end at the beginning of the next line.
  if (blocks.length > 1 && !range.endOffset && !plainText(blocks[blocks.length - 1], schema, range)) blocks.pop();
  if (!list) return blocks;
  // A parent selected along with its children carries the nested list with it.
  return [...new Set(blocks.map(block => {
    for (let node = block; node !== root && node.localName !== 'table'; node = node.parentElement!) {
      if (node.localName !== 'li') continue;
      block = node;
      if (node.parentNode!.contains(start)) break;
    }
    return block;
  }))];
};

const matchesBlock = (block: HTMLElement, tag: string, root: HTMLElement, list: boolean): boolean => {
  if (list) return block.localName === 'li' &&
    (block.dataset.checked ? 'task' : block.parentElement?.localName) === tag;
  return tag === 'blockquote' ? !!enclosingFormat(block, root, [tag]) : block.localName === tag;
};

const changeBlock = (block: HTMLElement, tag: string, list: boolean) => {
  const parent = block.parentElement;
  const isItem = block.localName === 'li';
  if (isItem && isList(parent)) {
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
  const item = isItem ? block : renameElement(block, 'li');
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
  if (task ? !spec.task : list !== isListTag(tag)) return;
  ensureBlock(root, range);
  const blocks = selectedTargets(root, range, schema, list);
  const turnOff = mode && blocks.every(block => matchesBlock(block, tag, root, list));
  const target = turnOff ? 'p' : tag;

  withBlockSelection(root, schema, range, () => {
    if (turnOff && list) return liftListItems(blocks, schema, range.collapsed);
    if (turnOff && tag === 'blockquote') return liftSelectedQuotes(blocks, root, range, schema);
    let last: HTMLElement | null = null;
    for (const block of blocks) {
      if (matchesBlock(block, target, root, list)) last = block;
      else if (!list && block.firstElementChild && block.querySelector(schema.blockSelector)) {
        // Format the item's own text without moving a nested list or table into the new block.
        for (const run of partsOf(block, schema)) {
          if (!Array.isArray(run)) continue;
          if (run[0].nodeName === 'INPUT') run.shift();
          if (run.some(node => range.intersectsNode(node))) last = wrapBlock(block, run, target);
        }
      } else last = changeBlock(block, target, list);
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
