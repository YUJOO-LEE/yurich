import type { Schema } from './schema';

// Tags that start a new line in HTML. Outside the schema they still mark where a line ends.
const HTML_BLOCK_SELECTOR = [
  'address', 'article', 'aside', 'blockquote', 'dd', 'details', 'div', 'dl', 'dt', 'fieldset',
  'figcaption', 'figure', 'footer', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hr', 'li',
  'main', 'nav', 'ol', 'p', 'pre', 'section', 'summary', 'table', 'tbody', 'td', 'tfoot', 'th',
  'thead', 'tr', 'ul',
].join(',');

// A <form> exposes its controls as its own properties (<input name="tagName">), so nothing read from it can be trusted
export const readFormChildren = (form: HTMLFormElement): Node[] => {
  const contents = document.createRange();
  contents.selectNodeContents(form);
  return Array.from(contents.cloneContents().childNodes);
};

export const sanitizeStyle = (style: string | null, schema: Schema): string => {
  if (!style || !schema.blockStyles.size) return '';
  const kept: string[] = [];
  for (const declaration of style.split(';')) {
    const colon = declaration.indexOf(':');
    if (colon === -1) continue;
    const property = declaration.slice(0, colon).trim().toLowerCase();
    const value = declaration.slice(colon + 1).trim().toLowerCase();
    if (schema.blockStyles.get(property)?.has(value)) kept.push(`${property}: ${value}`);
  }
  return kept.join('; ');
};

let outputDocument: Document | undefined;
const getOutputDocument = (): Document => outputDocument ??= document.implementation.createHTMLDocument('');

const cleanChildren = (nodes: Iterable<Node>, parent: Element | DocumentFragment, schema: Schema): void => {
  const doc = parent.ownerDocument;
  for (const node of nodes) {
    if (node instanceof HTMLFormElement) {
      cleanChildren(readFormChildren(node), parent, schema);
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
      cleanChildren(node.childNodes, el, schema);
      parent.appendChild(el);
      continue;
    }

    const block = schema.blocks.get(tag);
    const blockLike = block || node.matches(HTML_BLOCK_SELECTOR);
    // A paragraph cannot contain blocks. Unknown containers only preserve a line around inline content.
    if (!blockLike || ((!block || block.tag === 'p') && node.querySelector(HTML_BLOCK_SELECTOR))) {
      cleanChildren(node.childNodes, parent, schema);
      continue;
    }

    const el = doc.createElement(block?.tag ?? 'p');
    const style = sanitizeStyle(node.getAttribute('style'), schema);
    if (style) el.setAttribute('style', style);
    cleanChildren(node.childNodes, el, schema);
    if (block || el.hasChildNodes()) parent.appendChild(el);
  }
};

export const sanitizeNodes = (nodes: Iterable<Node>, schema: Schema): string => {
  const container = getOutputDocument().createElement('div');
  cleanChildren(nodes, container, schema);
  return container.innerHTML;
};

export const sanitizeFragment = (nodes: Iterable<Node>, schema: Schema): DocumentFragment => {
  const fragment = getOutputDocument().createDocumentFragment();
  cleanChildren(nodes, fragment, schema);
  return fragment;
};

export const parseHTML = (html: string, schema: Schema): DocumentFragment =>
  sanitizeFragment(html ? new DOMParser().parseFromString(html, 'text/html').body.childNodes : [], schema);
