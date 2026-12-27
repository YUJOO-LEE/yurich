import type { DocumentJSON, Extension, MarkJSON, NodeJSON } from './types';
import type { Schema } from './schema';
import { createSchema, endsBlock, isBlock } from './schema';
import { readChildren } from './dom';
import { readBlockStyles, validatedMarkAttributes, isDroppedTag } from './html-policy';
import { sanitizeNodes } from './sanitize';

// Rich paste needs the start of each node in the text, including generated newlines.
export const plainText = (
  parent: Node, schema: Schema, range?: Range, runs?: [ChildNode, number][], image = '\0', text = '',
): string => {
  let afterBlock: boolean | undefined;
  for (let node = parent.firstChild; node; node = node.nextSibling) {
    if (range && !range.intersectsNode(node)) continue;
    const block = isBlock(node, schema);
    if (afterBlock !== undefined && (afterBlock || block)) text += '\n';
    runs?.push([node, text.length]);
    if (node instanceof Text) {
      text += range ? node.data.slice(node === range.startContainer ? range.startOffset : 0,
        node === range.endContainer ? range.endOffset : undefined) : node.data;
    } else if (node.nodeName === 'BR') {
      // A final break on an empty line is the browser's caret placeholder.
      if (parent instanceof DocumentFragment || !endsBlock(node, schema) ||
          /[^\n\0]\0*$/.test(text)) text += '\n';
    } else if (node.nodeName === 'IMG') text += image;
    else text = plainText(node, schema, range, runs, image, text);
    afterBlock = block;
  }
  return text;
};

export const selectedText = (range: Range | null, schema: Schema, image?: string): string => {
  if (!range || range.collapsed) return '';
  const node = range.commonAncestorContainer;
  return node instanceof Text ? range.toString() : plainText(node, schema, range, undefined, image);
};

const camelCase = (property: string): string =>
  property.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());

const appendNodes = (
  nodes: Iterable<Node>, output: NodeJSON[], marks: MarkJSON[], schema: Schema, atRoot = false,
): void => {
  for (const node of nodes) {
    if (node instanceof Text || node instanceof HTMLBRElement) {
      const text = node.nodeValue ?? '\n';
      if (atRoot ? text.trim() : text) {
        const inline: NodeJSON = { type: 'text', text };
        if (marks.length) inline.marks = marks;
        output.push(inline);
      }
      continue;
    }
    if (!(node instanceof Element)) continue;
    const tag = node instanceof HTMLFormElement ? 'form' : node.localName;
    if (isDroppedTag(tag)) continue;
    if (tag === 'img') {
      schema.image?.json(node, output, marks);
      continue;
    }
    const markSpec = schema.marks.get(tag);
    if (markSpec) {
      const mark: MarkJSON = { type: markSpec.type };
      const attrs = validatedMarkAttributes(node, markSpec);
      if (attrs.length) mark.attrs = Object.fromEntries(attrs);
      appendNodes(node.childNodes, output, [...marks, mark], schema);
      continue;
    }

    const blockSpec = schema.blocks.get(tag);
    if (!blockSpec) {
      appendNodes(readChildren(node), output, marks, schema);
      continue;
    }

    const block: NodeJSON = { type: blockSpec.type };
    const attrs: Record<string, unknown> = { ...blockSpec.attrs };
    for (const [property, value] of readBlockStyles(node.getAttribute('style'), schema.blockStyles)) {
      if (value) attrs[camelCase(property)] = value;
    }
    if (Object.keys(attrs).length) block.attrs = attrs;

    const content: NodeJSON[] = [];
    appendNodes(node.childNodes, content, marks, schema);
    if (content.length) block.content = content;
    output.push(block);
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
