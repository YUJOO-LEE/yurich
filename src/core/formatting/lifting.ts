import { paragraph, isIndentation, isList, partsOf, renameElement, type Part } from '../dom/nodes';
import type { Schema } from '../document/schema';

const hasContent = (node: Node): boolean => ![...node.childNodes].every(isIndentation);

const fillEmpty = (block: HTMLElement): void => {
  if (!block.firstChild) block.append(block.ownerDocument.createElement('br'));
};

const liftedBlock = (container: HTMLElement, schema: Schema, part: Part): HTMLElement => {
  const block = Array.isArray(part) ? paragraph(container, part) : part;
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
  collapsed?: boolean,
): HTMLElement | null => {
  const output = container.ownerDocument.createDocumentFragment();
  let remainder: HTMLElement | null = null;
  let last: HTMLElement | null = null;
  for (const part of parts) {
    const moved = lift(part);
    if (moved) {
      remainder = null;
      output.append(...moved);
      last = moved[collapsed ? 0 : moved.length - 1];
    } else if (last) {
      remainder ??= container.cloneNode(false) as HTMLElement;
      remainder.append(...(Array.isArray(part) ? part : [part]));
      if (!remainder.parentNode && (parent || hasContent(remainder))) {
        (parent ? last : output).append(remainder);
      }
    }
  }
  if (!last) return null;
  if (parent) {
    while (container.nextSibling) last.append(container.nextSibling);
  }
  (parent ?? container).after(output);
  if (parent ? !container.firstChild : !hasContent(container)) container.remove();
  return last;
};

export const liftQuote = (quote: HTMLElement, selected: (node: Node) => boolean, schema: Schema): HTMLElement | null => {
  const parts = partsOf(quote, schema);
  if (parts.every(Array.isArray)) return toParagraph(quote);
  return liftParts(quote, parts, part => {
    const included = Array.isArray(part) ? part.some(selected) : selected(part);
    return included ? [liftedBlock(quote, schema, part)] : null;
  });
};

const unwrapItem = (item: HTMLElement, schema: Schema): HTMLElement[] => {
  if (item.firstChild?.nodeName === 'INPUT') item.firstChild.remove();
  const parts = partsOf(item, schema);
  if (parts.every(Array.isArray)) return [toParagraph(item)];
  return parts.filter(part => !Array.isArray(part) || !part.every(isIndentation))
    .map(part => liftedBlock(item, schema, part));
};

export const liftListItems = (items: HTMLElement[], schema: Schema, collapsed?: boolean): HTMLElement | null => {
  const lists = new Set<HTMLElement>();
  const selected = new Set(items);
  let last: HTMLElement | null = null;
  for (const item of selected) {
    const list = item.parentElement;
    if (isList(list)) lists.add(list);
    else {
      const blocks = unwrapItem(item, schema);
      item.replaceWith(...blocks);
      last = blocks[0];
    }
  }

  for (const list of lists) {
    const parent = list.parentElement?.localName === 'li' ? list.parentElement : undefined;
    const children = [...list.childNodes];
    last = liftParts(list, children, item => {
      // An outdented item can reappear when a later group lifts its new siblings.
      if (!(item instanceof HTMLElement) || !selected.delete(item)) return null;
      if (parent) {
        fillEmpty(item);
        return [item];
      }
      item.remove();
      return unwrapItem(item, schema);
    }, parent, collapsed) ?? last;
  }
  return last;
};
