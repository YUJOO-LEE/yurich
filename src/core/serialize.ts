import type { DocumentJSON, Extension, MarkJSON, NodeJSON } from './types';
import type { Schema } from './schema';
import type { InputRange } from './selection';
import { blockSpec, createSchema, endsBlock } from './schema';
import { readChildren, tagName } from './dom';
import { readBlockStyles, validatedMarkAttributes, isDroppedTag } from './html-policy';
import { sanitizeNodes } from './sanitize';

// Rich paste needs the start of each node in the text, including generated newlines.
export const plainText = (
  parent: Node, schema: Schema, range?: Range, runs?: [ChildNode, number][], image = '\0', text = '',
): string => {
  let afterBlock: boolean | undefined;
  for (let node = parent.firstChild; node; node = node.nextSibling) {
    if (range && !range.intersectsNode(node)) continue;
    const block = blockSpec(node, schema);
    // An empty table row can be fully covered by a cell in the preceding row.
    if (block?.structure && !node.firstChild && !block.table) continue;
    if (afterBlock !== undefined && (afterBlock || block)) text += '\n';
    if (!block?.structure) runs?.push([node, text.length]);
    if (node instanceof Text) {
      text += range ? node.data.slice(node === range.startContainer ? range.startOffset : 0,
        node === range.endContainer ? range.endOffset : undefined) : node.data;
    } else if (node.nodeName === 'BR') {
      // A final break on an empty line is the browser's caret placeholder.
      if (parent instanceof DocumentFragment || !endsBlock(node, schema) ||
          /[^\n\0]\0*$/.test(text)) text += '\n';
      else runs?.pop();
    } else if (node.nodeName === 'IMG') text += image;
    else if (!block && !node.firstChild) continue;
    else text = plainText(node, schema, range, runs, image, text);
    afterBlock = !!block;
  }
  return text;
};

export const selectedText = (range: InputRange | null, schema: Schema, image?: string): string => {
  if (!range || range.collapsed) return '';
  if (range.cells) return range.cells(plainText, schema, image);
  const node = range.commonAncestorContainer;
  return node instanceof Text ? range.toString() : plainText(node, schema, range, undefined, image);
};

const appendNodes = (
  nodes: Iterable<Node>, output: NodeJSON[], marks: MarkJSON[], schema: Schema, atRoot = false,
): void => {
  for (const node of nodes) {
    if (node instanceof Text || node.nodeName === 'BR') {
      const text = node.nodeValue ?? '\n';
      if (atRoot ? text.trim() : text) {
        const entry: NodeJSON = { type: 'text', text };
        if (marks.length) entry.marks = marks;
        output.push(entry);
      }
      continue;
    }
    if (!(node instanceof Element)) continue;
    const tag = tagName(node);
    if (isDroppedTag(tag)) continue;
    if (tag === 'img') {
      schema.image?.json(node, output, marks);
      continue;
    }
    const mark = schema.mark(node);
    if (mark) {
      const entry: MarkJSON = { type: mark.type };
      const attrs = validatedMarkAttributes(node, mark);
      if (attrs.length) entry.attrs = Object.fromEntries(attrs);
      appendNodes(node.childNodes, output, [...marks, entry], schema);
      continue;
    }
    const spec = schema.blocks.get(tag);
    if (!spec) {
      appendNodes(readChildren(node), output, marks, schema);
      continue;
    }
    const entry: NodeJSON = { type: spec.type };
    if (spec.attrs && Object.keys(spec.attrs).length) entry.attrs = { ...spec.attrs };
    for (const [property, value] of readBlockStyles(node, schema.blockStyles)) {
      if (value) (entry.attrs ??= {})[property.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())] = value;
    }
    const content: NodeJSON[] = [];
    appendNodes(node.childNodes, content, marks, schema);
    if (content.length) entry.content = content;
    spec.read?.(node, entry, schema);
    output.push(entry);
  }
};

export const nodesToJSON = (nodes: Iterable<Node>, schema: Schema): NodeJSON[] => {
  const content: NodeJSON[] = [];
  appendNodes(nodes, content, [], schema, true);
  return content;
};

export const toHTML = (el: HTMLElement, extensions: Extension[]): string =>
  sanitizeNodes(readChildren(el), createSchema(extensions));

export const toJSON = (el: HTMLElement, extensions: Extension[]): DocumentJSON => ({
  type: 'doc',
  content: nodesToJSON(readChildren(el), createSchema(extensions)),
});
