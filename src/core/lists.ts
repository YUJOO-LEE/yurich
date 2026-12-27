import type { Schema } from './schema';
import { ensureBlock, enclosingFormat, selectedBlocks, withBlockSelection } from './blocks';
import { convertListItem, liftListItems } from './lifting';
import { renameElement } from './dom';

type ListTag = 'ol' | 'ul';

const isItemOf = (block: HTMLElement, tag: ListTag): boolean =>
  block.localName === 'li' && block.parentElement?.localName === tag;

const listBlocks = (root: HTMLElement, range: Range, schema: Schema): HTMLElement[] =>
  [...new Set(selectedBlocks(root, range, schema).map(block => enclosingFormat(block, root, ['li']) ?? block))];

export const isListActive = (root: HTMLElement, range: Range, schema: Schema, tag: ListTag): boolean => {
  const blocks = listBlocks(root, range, schema);
  return blocks.length > 0 && blocks.every(block => isItemOf(block, tag));
};

// Each block becomes a list of its own; normalization joins the neighbours into one
const wrapInList = (block: HTMLElement, tag: ListTag): HTMLElement => {
  const list = document.createElement(tag);
  const item = renameElement(block, 'li');
  item.replaceWith(list);
  list.append(item);
  return item;
};

export const toggleList = (root: HTMLElement, range: Range, schema: Schema, tag: ListTag): void => {
  if (!schema.blocks.has(tag)) return;

  ensureBlock(root, range);
  const blocks = listBlocks(root, range, schema);
  const turnOff = blocks.every(block => isItemOf(block, tag));

  withBlockSelection(root, schema, range, () => {
    if (turnOff) return liftListItems(blocks, schema, range.collapsed ? range.startContainer : undefined);
    let last: HTMLElement | null = null;
    for (const block of blocks) {
      if (isItemOf(block, tag)) last = block;
      else last = wrapInList(block.localName === 'li' ? convertListItem(block, 'p') : block, tag);
    }
    return last;
  });
};
