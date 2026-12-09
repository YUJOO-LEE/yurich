import { isList, renameElement } from './dom';
import { isBlock, type Schema } from './schema';

type Part = { nodes: Node[]; block: HTMLElement | null };

export const isIndentation = (node: Node): boolean =>
  node.nodeType === Node.TEXT_NODE && /^[\t\n\f\r ]*$/.test(node.textContent ?? '');

const hasContent = (node: Node): boolean => Array.from(node.childNodes).some(child => !isIndentation(child));

const partsOf = (container: HTMLElement, schema: Schema): Part[] => {
  const parts: Part[] = [];
  let inline: Part | null = null;
  for (const child of container.childNodes) {
    if (isBlock(child, schema)) {
      parts.push({ nodes: [child], block: child });
      inline = null;
    } else {
      if (!inline) parts.push(inline = { nodes: [], block: null });
      inline.nodes.push(child);
    }
  }
  return parts;
};

const copyBlockStyles = (from: HTMLElement, to: HTMLElement, schema: Schema): void => {
  for (const property of schema.blockStyles.keys()) {
    const value = from.style.getPropertyValue(property);
    if (value && !to.style.getPropertyValue(property)) to.style.setProperty(property, value);
  }
};

const fillEmpty = (block: HTMLElement): void => {
  if (!block.firstChild) block.append(block.ownerDocument.createElement('br'));
};

const paragraph = (container: HTMLElement, nodes: Node[]): HTMLElement => {
  const block = container.ownerDocument.createElement('p');
  block.append(...nodes);
  fillEmpty(block);
  return block;
};

const paragraphFrom = (container: HTMLElement): HTMLElement => {
  const block = paragraph(container, Array.from(container.childNodes));
  for (const { name, value } of container.attributes) block.setAttribute(name, value);
  return block;
};

// Retain the prefix in place and move each remaining node into exactly one output segment.
const liftParts = <T>(
  container: HTMLElement,
  parts: T[],
  selected: (part: T) => boolean,
  nodesOf: (part: T) => Node[],
  lift: (part: T) => HTMLElement[],
): HTMLElement | null => {
  const first = parts.findIndex(selected);
  if (first < 0) return null;
  const output = container.ownerDocument.createDocumentFragment();
  let remainder: HTMLElement | null = null;
  let last: HTMLElement | null = null;
  const retainRemainder = (): void => {
    if (remainder && hasContent(remainder)) output.append(remainder);
    remainder = null;
  };
  for (const part of parts.slice(first)) {
    if (selected(part)) {
      retainRemainder();
      const moved = lift(part);
      output.append(...moved);
      last = moved[moved.length - 1] ?? last;
    } else {
      remainder ??= container.cloneNode(false) as HTMLElement;
      remainder.append(...nodesOf(part));
    }
  }
  retainRemainder();
  container.after(output);
  if (!hasContent(container)) container.remove();
  return last;
};

export const childWithin = (container: HTMLElement, node: Node): Node | null => {
  let child = node;
  while (child.parentNode && child.parentNode !== container) child = child.parentNode;
  return child.parentNode === container ? child : null;
};

export const liftQuote = (quote: HTMLElement, selected: ReadonlySet<Node>, schema: Schema): HTMLElement | null => {
  const parts = partsOf(quote, schema);
  if (!parts.some(part => part.block)) {
    const block = paragraphFrom(quote);
    quote.replaceWith(block);
    return block;
  }
  return liftParts(quote, parts, part => part.nodes.some(node => selected.has(node)), part => part.nodes, part => {
    const block = part.block ?? paragraph(quote, part.nodes);
    copyBlockStyles(quote, block, schema);
    fillEmpty(block);
    return [block];
  });
};

const unwrapItem = (item: HTMLElement, schema: Schema): HTMLElement[] => {
  const parts = partsOf(item, schema);
  if (!parts.some(part => part.block)) return [paragraphFrom(item)];
  const blocks: HTMLElement[] = [];
  for (const part of parts) {
    if (!part.block && part.nodes.every(isIndentation)) continue;
    const block = part.block ?? paragraph(item, part.nodes);
    copyBlockStyles(item, block, schema);
    fillEmpty(block);
    blocks.push(block);
  }
  return blocks;
};

const outdentItems = (list: HTMLElement, parent: HTMLElement, selected: ReadonlySet<Node>): HTMLElement | null => {
  const output = list.ownerDocument.createDocumentFragment();
  let last: HTMLElement | null = null;
  let remainder: HTMLElement | null = null;
  for (const child of Array.from(list.childNodes)) {
    if (child instanceof HTMLElement && selected.has(child)) {
      fillEmpty(child);
      output.append(child);
      last = child;
      remainder = null;
    } else if (last) {
      // Unselected inner siblings stay beneath the preceding outdented item.
      if (!remainder) {
        remainder = list.cloneNode(false) as HTMLElement;
        last.append(remainder);
      }
      remainder.append(child);
    }
  }
  if (!last) return null;
  while (list.nextSibling) last.append(list.nextSibling);
  parent.after(output);
  if (!list.firstChild) list.remove();
  return last;
};

export const liftListItems = (items: HTMLElement[], schema: Schema, caret?: Node): HTMLElement | null => {
  const groups = new Map<HTMLElement, Set<Node>>();
  const selected = new Set(items);
  let last: HTMLElement | null = null;
  for (const item of selected) {
    const list = item.parentElement;
    if (!isList(list)) {
      const blocks = unwrapItem(item, schema);
      item.replaceWith(...blocks);
      last = blocks[0];
      continue;
    }
    // Moving a selected ancestor already lifts its descendants by one level.
    let ancestor = list.closest<HTMLElement>('li');
    while (ancestor && !selected.has(ancestor)) ancestor = ancestor.parentElement?.closest('li') ?? null;
    if (ancestor) continue;
    let group = groups.get(list);
    if (!group) groups.set(list, group = new Set());
    group.add(item);
  }

  let caretBlock: HTMLElement | null = null;
  for (const [list, items] of groups) {
    const parent = list.parentElement;
    if (parent?.localName === 'li') last = outdentItems(list, parent, items) ?? last;
    else {
      const children = Array.from(list.children) as HTMLElement[];
      last = liftParts(list, children, item => items.has(item), item => [item], item => {
        const containsCaret = item.contains(caret ?? null);
        const blocks = unwrapItem(item, schema);
        item.remove();
        if (containsCaret) caretBlock = blocks.find(block => block.contains(caret ?? null)) ?? blocks[0];
        return blocks;
      }) ?? last;
    }
  }
  return caretBlock ?? last;
};

export const convertListItem = (item: HTMLElement, tag: string): HTMLElement => {
  const list = item.parentElement;
  if (isList(list)) {
    const tail = list.cloneNode(false) as HTMLElement;
    while (item.nextSibling) tail.append(item.nextSibling);
    list.after(item);
    if (tail.firstChild) item.after(tail);
    if (!list.firstChild) list.remove();
  }
  return renameElement(item, tag);
};
