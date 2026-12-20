import { isList, renameElement } from './dom';
import { isBlock, type Schema } from './schema';

type Part = HTMLElement | Node[];

export const isIndentation = (node: Node): boolean =>
  node instanceof Text && /^[\t\n\f\r ]*$/.test(node.data);

const hasContent = (node: Node): boolean => Array.from(node.childNodes).some(child => !isIndentation(child));

const partsOf = (container: HTMLElement, schema: Schema): Part[] => {
  const parts: Part[] = [];
  let inline: Node[] | null = null;
  for (const child of container.childNodes) {
    if (isBlock(child, schema)) {
      parts.push(child);
      inline = null;
    } else {
      if (!inline) parts.push(inline = []);
      inline.push(child);
    }
  }
  return parts;
};

const fillEmpty = (block: HTMLElement): void => {
  if (!block.firstChild) block.append(block.ownerDocument.createElement('br'));
};

const liftedBlock = (container: HTMLElement, schema: Schema, part: Part): HTMLElement => {
  const block = Array.isArray(part) ? container.ownerDocument.createElement('p') : part;
  if (Array.isArray(part)) block.append(...part);
  for (const property of schema.blockStyles.keys()) {
    const value = container.style.getPropertyValue(property);
    if (value && !block.style.getPropertyValue(property)) block.style.setProperty(property, value);
  }
  fillEmpty(block);
  return block;
};

const toParagraph = (container: HTMLElement): HTMLElement => {
  fillEmpty(container);
  return renameElement(container, 'p');
};

// Retain the prefix in place and move each remaining node into exactly one output segment.
const liftParts = <T extends Node | Node[]>(
  container: HTMLElement,
  parts: T[],
  lift: (part: T) => HTMLElement[] | null,
  parent?: HTMLElement,
): HTMLElement | null => {
  const output = container.ownerDocument.createDocumentFragment();
  let remainder: HTMLElement | null = null;
  let last: HTMLElement | null = null;
  const retainRemainder = (): void => {
    // Remaining inner siblings stay beneath the preceding outdented item.
    if (parent && last && remainder) last.append(remainder);
    else if (remainder && hasContent(remainder)) output.append(remainder);
    remainder = null;
  };
  for (const part of parts) {
    const moved = lift(part);
    if (moved) {
      retainRemainder();
      output.append(...moved);
      last = moved[moved.length - 1];
    } else if (last) {
      remainder ??= container.cloneNode(false) as HTMLElement;
      if (Array.isArray(part)) remainder.append(...part);
      else remainder.append(part);
    }
  }
  if (!last) return null;
  retainRemainder();
  if (parent) {
    while (container.nextSibling) last.append(container.nextSibling);
  }
  (parent ?? container).after(output);
  if (parent ? !container.firstChild : !hasContent(container)) container.remove();
  return last;
};

export const liftQuote = (quote: HTMLElement, selected: ReadonlySet<Node>, schema: Schema): HTMLElement | null => {
  const parts = partsOf(quote, schema);
  if (parts.every(Array.isArray)) return toParagraph(quote);
  return liftParts(quote, parts, part => {
    const included = Array.isArray(part) ? part.some(node => selected.has(node)) : selected.has(part);
    return included ? [liftedBlock(quote, schema, part)] : null;
  });
};

const unwrapItem = (item: HTMLElement, schema: Schema): HTMLElement[] => {
  const parts = partsOf(item, schema);
  if (parts.every(Array.isArray)) return [toParagraph(item)];
  const blocks: HTMLElement[] = [];
  for (const part of parts) {
    if (Array.isArray(part) && part.every(isIndentation)) continue;
    blocks.push(liftedBlock(item, schema, part));
  }
  return blocks;
};

export const liftListItems = (items: HTMLElement[], schema: Schema, caret?: Node): HTMLElement | null => {
  const lists = new Set<HTMLElement>();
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
    if (lists.has(list)) continue;
    // Moving a selected ancestor already lifts its descendants by one level.
    let ancestor = list.parentElement;
    while (ancestor && !selected.has(ancestor)) ancestor = ancestor.parentElement;
    if (!ancestor) lists.add(list);
  }

  let caretBlock: HTMLElement | null = null;
  for (const list of lists) {
    const parent = list.parentElement?.localName === 'li' ? list.parentElement : undefined;
    const children = Array.from<ChildNode>(parent ? list.childNodes : list.children);
    last = liftParts(list, children, item => {
      // An outdented item can reappear when a later group lifts its new siblings.
      if (!(item instanceof HTMLElement) || !selected.delete(item)) return null;
      if (parent) {
        fillEmpty(item);
        return [item];
      }
      const containsCaret = caret && item.contains(caret);
      item.remove();
      const blocks = unwrapItem(item, schema);
      if (containsCaret) caretBlock = blocks.find(block => block.contains(caret)) ?? blocks[0];
      return blocks;
    }, parent) ?? last;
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
