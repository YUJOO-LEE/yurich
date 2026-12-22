import { isList, readChildren, renameElement, unwrap, wrapLooseContent } from './dom';
import { parseHTMLDocument } from './html-parser';
import { sanitizeStyle, validatedMarkAttributes, isDroppedTag } from './html-policy';
import { isBlock, type Schema } from './schema';
import type { MarkSpec } from './types';

// Tags that start a new line in HTML. Outside the schema they still mark where a line ends.
const HTML_BLOCK_SELECTOR =
  'address,article,aside,blockquote,dd,details,div,dl,dt,fieldset,figcaption,figure,footer,h1,h2,h3,h4,h5,h6,' +
  'header,hr,li,main,nav,ol,p,pre,section,summary,table,tbody,td,tfoot,th,thead,tr,ul';

let outputDocument: Document | undefined;
export const getOutputDocument = (): Document => outputDocument ??= document.createElement('template').content.ownerDocument;

export const sanitizedElement = (
  doc: Document, source: Element, tag: string, schema: Schema, mark?: MarkSpec,
): HTMLElement => {
  const el = doc.createElement(tag);
  if (mark) {
    for (const [name, value] of validatedMarkAttributes(source, mark)) el.setAttribute(name, value);
  } else {
    const style = sanitizeStyle(source.getAttribute('style'), schema.blockStyles);
    if (style) el.setAttribute('style', style);
  }
  return el;
};

const cleanChildren = (
  parent: Element | DocumentFragment, nodes: Iterable<Node>, schema: Schema, point?: { node: Text },
): void => {
  const doc = parent.ownerDocument;
  for (const node of nodes) {
    if (node instanceof HTMLFormElement) {
      cleanChildren(parent, readChildren(node), schema, point);
      continue;
    }
    if (node instanceof Text) {
      const text = parent.appendChild(doc.createTextNode(node.data));
      if (point?.node === node) point.node = text;
      continue;
    }
    if (!(node instanceof Element) || isDroppedTag(node.localName)) continue;
    const tag = node.localName;
    if (tag === 'br') {
      parent.appendChild(doc.createElement('br'));
      continue;
    }

    const mark = schema.marks.get(tag);
    const spec = mark ?? schema.blocks.get(tag);
    const name = spec?.tag ?? 'p';
    // Unknown block containers keep a paragraph only around inline content.
    if ((!spec && !node.matches(HTML_BLOCK_SELECTOR)) ||
        (name === 'p' && !mark && node.querySelector(HTML_BLOCK_SELECTOR))) {
      cleanChildren(parent, node.childNodes, schema, point);
      continue;
    }

    // Mapping a history boundary only needs the structure. Don't call attribute rules twice.
    const el = point ? doc.createElement(name) : sanitizedElement(doc, node, name, schema, mark);
    cleanChildren(el, node.childNodes, schema, point);
    if (spec || el.firstChild) parent.appendChild(el);
  }
};

export const sanitizeNodes = (nodes: Iterable<Node>, schema: Schema): string => {
  const doc = getOutputDocument();
  const container = doc.createElement('div');
  cleanChildren(container, nodes, schema);
  return container.innerHTML;
};

export const sanitizeFragment = (nodes: Iterable<Node>, schema: Schema, point?: { node: Text }): DocumentFragment => {
  const doc = getOutputDocument();
  const fragment = doc.createDocumentFragment();
  cleanChildren(fragment, nodes, schema, point);
  return fragment;
};

export const parseHTML = (html: string, schema: Schema): DocumentFragment =>
  sanitizeFragment(html ? parseHTMLDocument(html).body.childNodes : [], schema);

// Visit only blocks from the recorded schema. Parents come first so a list item
// whose list was removed becomes a paragraph even if another list type still uses li.
export const adaptBlocks = (body: HTMLElement, schema: Schema, selector: string): void => {
  for (const child of body.querySelectorAll(selector)) {
    if (isBlock(child, schema) && (child.localName !== 'li' || isList(child.parentNode))) continue;
    if (child.querySelector(selector)) unwrap(child);
    else renameElement(child, 'p');
  }
};

export const historyFragment = (
  body: HTMLElement, schema: Schema, selector: string, point?: { node: Text },
): DocumentFragment => {
  if (schema.blockSelector !== selector) adaptBlocks(body, schema, selector);
  const fragment = sanitizeFragment(body.childNodes, schema, point);
  wrapLooseContent(fragment, schema, point?.node);
  return fragment;
};
