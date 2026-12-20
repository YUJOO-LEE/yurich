import { readChildren } from './dom';
import { parseHTMLDocument } from './html-parser';
import { sanitizeStyle } from './html-policy';
import type { Schema } from './schema';
import type { BlockSpec, MarkSpec } from './types';

// Tags that start a new line in HTML. Outside the schema they still mark where a line ends.
const HTML_BLOCK_SELECTOR =
  'address,article,aside,blockquote,dd,details,div,dl,dt,fieldset,figcaption,figure,footer,h1,h2,h3,h4,h5,h6,' +
  'header,hr,li,main,nav,ol,p,pre,section,summary,table,tbody,td,tfoot,th,thead,tr,ul';

let outputDocument: Document | undefined;
const getOutputDocument = (): Document => outputDocument ??= document.implementation.createHTMLDocument('');

export const sanitizedElement = (
  doc: Document, source: Element, tag: string, schema: Schema, mark?: MarkSpec,
): HTMLElement => {
  const el = doc.createElement(tag);
  if (mark) {
    for (const [name, value] of schema.markAttributes(source, mark)) el.setAttribute(name, value);
  } else {
    const style = sanitizeStyle(source.getAttribute('style'), schema.blockStyles);
    if (style) el.setAttribute('style', style);
  }
  return el;
};

// Unknown block containers keep a paragraph only around inline content.
export const shouldUnwrap = (node: Element, mark?: MarkSpec, block?: BlockSpec): boolean =>
  !mark && ((!block && !node.matches(HTML_BLOCK_SELECTOR)) ||
    ((!block || block.tag === 'p') && !!node.firstElementChild && !!node.querySelector(HTML_BLOCK_SELECTOR)));

const cleanChildren = (doc: Document, parent: Element | DocumentFragment, nodes: Iterable<Node>, schema: Schema): void => {
  for (const node of nodes) {
    if (node instanceof HTMLFormElement) {
      cleanChildren(doc, parent, readChildren(node), schema);
      continue;
    }
    if (node instanceof Text) {
      parent.appendChild(doc.createTextNode(node.data));
      continue;
    }
    if (!(node instanceof Element) || schema.isDroppedTag(node.localName)) continue;
    const tag = node.localName;
    if (tag === 'br') {
      parent.appendChild(doc.createElement('br'));
      continue;
    }

    const mark = schema.marks.get(tag);
    const block = schema.blocks.get(tag);
    if (shouldUnwrap(node, mark, block)) {
      cleanChildren(doc, parent, node.childNodes, schema);
      continue;
    }

    const spec = mark ?? block;
    const el = sanitizedElement(doc, node, spec?.tag ?? 'p', schema, mark);
    cleanChildren(doc, el, node.childNodes, schema);
    if (spec || el.firstChild) parent.appendChild(el);
  }
};

export const sanitizeNodes = (nodes: Iterable<Node>, schema: Schema): string => {
  const doc = getOutputDocument();
  const container = doc.createElement('div');
  cleanChildren(doc, container, nodes, schema);
  return container.innerHTML;
};

export const sanitizeFragment = (nodes: Iterable<Node>, schema: Schema): DocumentFragment => {
  const doc = getOutputDocument();
  const fragment = doc.createDocumentFragment();
  cleanChildren(doc, fragment, nodes, schema);
  return fragment;
};

export const parseHTML = (html: string, schema: Schema): DocumentFragment =>
  sanitizeFragment(html ? parseHTMLDocument(html).body.childNodes : [], schema);
