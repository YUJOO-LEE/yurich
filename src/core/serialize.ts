import type { DocumentJSON, Extension, MarkJSON, NodeJSON } from './types';
import type { Schema } from './schema';
import { createSchema, endsBlock, isBlock } from './schema';
import { readChildren } from './dom';
import { readBlockStyles } from './html-policy';
import { sanitizeNodes } from './sanitize';

export const plainText = (parent: Node, schema: Schema, range?: Range): string => {
  let text = '';
  let afterBlock: boolean | undefined;
  for (let node = parent.firstChild; node; node = node.nextSibling) {
    if (range && !range.intersectsNode(node)) continue;
    const block = isBlock(node, schema);
    if (afterBlock !== undefined && (afterBlock || block)) text += '\n';
    if (node instanceof Text) {
      text += range ? node.data.slice(node === range.startContainer ? range.startOffset : 0,
        node === range.endContainer ? range.endOffset : undefined) : node.data;
    } else if (node.nodeName === 'BR') {
      // A trailing break alone or after another break holds the last empty line open.
      if (!endsBlock(node, schema) || (node.previousSibling ? node.previousSibling.nodeName !== 'BR' : !isBlock(parent, schema))) text += '\n';
    } else text += plainText(node, schema, range);
    afterBlock = block;
  }
  return text;
};

const camelCase = (property: string): string =>
  property.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());

const appendText = (output: NodeJSON[], text: string, marks: MarkJSON[]): void => {
  const node: NodeJSON = { type: 'text', text };
  if (marks.length) node.marks = [...marks];
  output.push(node);
};

const appendNodes = (
  nodes: Iterable<Node>, output: NodeJSON[], marks: MarkJSON[], schema: Schema, atRoot = false,
): void => {
  for (const node of nodes) {
    if (node instanceof Text) {
      const text = node.data;
      if (atRoot ? text.trim() : text) appendText(output, text, marks);
      continue;
    }
    if (!(node instanceof Element)) continue;
    if (node instanceof HTMLFormElement) {
      appendNodes(readChildren(node), output, marks, schema);
      continue;
    }

    const tag = node.localName;
    if (schema.isDroppedTag(tag)) continue;
    if (tag === 'br') {
      if (!atRoot) appendText(output, '\n', marks);
      continue;
    }

    const markSpec = schema.marks.get(tag);
    if (markSpec) {
      const mark: MarkJSON = { type: markSpec.type };
      const attrs = schema.markAttributes(node, markSpec);
      if (attrs.length) mark.attrs = Object.fromEntries(attrs);
      appendNodes(node.childNodes, output, [...marks, mark], schema);
      continue;
    }

    const blockSpec = schema.blocks.get(tag);
    if (!blockSpec) {
      appendNodes(node.childNodes, output, marks, schema);
      continue;
    }

    const block: NodeJSON = { type: blockSpec.type };
    const attrs: Record<string, unknown> = { ...blockSpec.attrs };
    const style = node.getAttribute('style');
    if (style) {
      for (const [property, value] of readBlockStyles(style, schema.blockStyles)) {
        if (value) attrs[camelCase(property)] = value;
      }
    }
    if (Object.keys(attrs).length) block.attrs = attrs;

    const content: NodeJSON[] = [];
    appendNodes(node.childNodes, content, marks, schema);
    if (content.length) block.content = content;
    output.push(block);
  }
};

export const nodeToJSON = (node: Node, schema: Schema): NodeJSON[] => {
  const content: NodeJSON[] = [];
  appendNodes([node], content, [], schema, true);
  return content;
};

export const toHTML = (el: HTMLElement, extensions: Extension[]): string =>
  sanitizeNodes(readChildren(el), createSchema(extensions));

export const toJSON = (el: HTMLElement, extensions: Extension[]): DocumentJSON => {
  const content: NodeJSON[] = [];
  appendNodes(readChildren(el), content, [], createSchema(extensions), true);
  return { type: 'doc', content };
};
