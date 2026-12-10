import { readChildren } from './dom';
import { parseHTMLDocument } from './html-parser';
import { sanitizeStyle } from './html-policy';
import type { Schema } from './schema';

// Tags that start a new line in HTML. Outside the schema they still mark where a line ends.
const HTML_BLOCK_SELECTOR = [
  'address', 'article', 'aside', 'blockquote', 'dd', 'details', 'div', 'dl', 'dt', 'fieldset',
  'figcaption', 'figure', 'footer', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hr', 'li',
  'main', 'nav', 'ol', 'p', 'pre', 'section', 'summary', 'table', 'tbody', 'td', 'tfoot', 'th',
  'thead', 'tr', 'ul',
].join(',');

let outputDocument: Document | undefined;
const getOutputDocument = (): Document => outputDocument ??= document.implementation.createHTMLDocument('');

const cleanChildren = (doc: Document, parent: Element | DocumentFragment, nodes: Iterable<Node>, schema: Schema): void => {
  for (const node of nodes) {
    if (node instanceof HTMLFormElement) {
      cleanChildren(doc, parent, readChildren(node), schema);
      continue;
    }
    if (node.nodeType === Node.TEXT_NODE) {
      parent.appendChild(doc.createTextNode(node.textContent ?? ''));
      continue;
    }
    if (!(node instanceof Element) || schema.isDroppedTag(node.localName)) continue;
    const tag = node.localName;
    if (tag === 'br') {
      parent.appendChild(doc.createElement('br'));
      continue;
    }

    const mark = schema.marks.get(tag);
    if (mark) {
      const el = doc.createElement(mark.tag);
      for (const [name, value] of schema.markAttributes(node, mark)) el.setAttribute(name, value);
      cleanChildren(doc, el, node.childNodes, schema);
      parent.appendChild(el);
      continue;
    }

    const block = schema.blocks.get(tag);
    const blockLike = block || node.matches(HTML_BLOCK_SELECTOR);
    // A paragraph cannot contain blocks. Unknown containers only preserve a line around inline content.
    if (!blockLike || ((!block || block.tag === 'p') && node.firstElementChild && node.querySelector(HTML_BLOCK_SELECTOR))) {
      cleanChildren(doc, parent, node.childNodes, schema);
      continue;
    }

    const el = doc.createElement(block?.tag ?? 'p');
    const style = sanitizeStyle(node.getAttribute('style'), schema.blockStyles);
    if (style) el.setAttribute('style', style);
    cleanChildren(doc, el, node.childNodes, schema);
    if (block || el.hasChildNodes()) parent.appendChild(el);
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
