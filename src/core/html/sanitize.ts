import { isList, readChildren, tagName, renameElement, unwrap, wrapLooseContent } from '../dom/nodes';
import { parseHTMLDocument } from './parser';
import { readBlockStyles, validatedMarkAttributes, isDroppedTag } from './policy';
import { isBlock, type Schema } from '../document/schema';
import type { MarkSpec } from '../types';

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
    const styles = readBlockStyles(source, schema.blockStyles);
    if (styles.length) el.setAttribute('style', styles.map(pair => pair.join(': ')).join('; '));
  }
  return el;
};

export type ReadContext = {
  range?: Range;
  node?: Text;
  html?: string;
  images?: HTMLImageElement[];
  fallback?: () => boolean;
  finish?: () => void;
};

const cleanChildren = (
  parent: Element | DocumentFragment, nodes: Iterable<Node>, schema: Schema, context?: ReadContext, editing?: boolean,
): void => {
  const doc = parent.ownerDocument;
  for (const node of nodes) {
    if (node instanceof Text) {
      const text = parent.appendChild(doc.createTextNode(node.data));
      if (context?.node === node) context.node = text;
      continue;
    }
    if (!(node instanceof Element)) continue;
    const tag = tagName(node);
    if (isDroppedTag(tag)) continue;
    if (tag === 'br') {
      parent.appendChild(doc.createElement('br'));
      continue;
    }

    if (tag === 'img') {
      schema.image?.read(node, parent, schema, context);
      continue;
    }
    const mark = schema.mark(node);
    const block = mark ? undefined : schema.blocks.get(tag);
    const name = (mark ?? block)?.tag ?? 'p';
    // Unknown block containers keep a paragraph only around inline content.
    if (tag === 'form' || (!mark && !block && !node.matches(HTML_BLOCK_SELECTOR)) ||
        (name === 'p' && !mark && node.querySelector(HTML_BLOCK_SELECTOR))) {
      cleanChildren(parent, readChildren(node), schema, context, editing);
      continue;
    }

    // Mapping a history boundary only needs the structure. Don't call attribute rules twice.
    const el = context?.node ? doc.createElement(name) : sanitizedElement(doc, node, name, schema, mark);
    cleanChildren(el, node.childNodes, schema, context, editing);
    block?.read?.(node, el, schema, editing, context);
    if (block || el.firstChild) parent.appendChild(el);
  }
};

// The HTML parser consumes the first newline after an opening pre tag.
export const preserveNewline = (html: string) => html.replace(/<pre\b[^>]*>\n/g, '$&\n');

export const sanitizeNodes = (nodes: Iterable<Node>, schema: Schema): string => {
  const container = getOutputDocument().createElement('div');
  cleanChildren(container, nodes, schema);
  return preserveNewline(container.innerHTML);
};

export const sanitizeFragment = (source: string | Node, schema: Schema, context?: ReadContext): DocumentFragment => {
  const fragment = getOutputDocument().createDocumentFragment();
  if (source) {
    const root = typeof source === 'string' ? parseHTMLDocument(source).body : source;
    cleanChildren(fragment, root.childNodes, schema, context, true);
  }
  return fragment;
};

// Visit only blocks from the recorded schema. Parents come first so a list item
// whose list was removed becomes a paragraph even if another list type still uses li.
export const adaptBlocks = (body: HTMLElement, schema: Schema, selector: string): void => {
  for (const child of body.querySelectorAll(selector)) {
    // A newly enabled inline mark may reuse a former block tag or alias.
    if (schema.mark(child) ||
        (isBlock(child, schema) && (child.localName !== 'li' || isList(child.parentNode)))) continue;
    if (child.querySelector(selector)) unwrap(child);
    else renameElement(child, 'p');
  }
};

export const historyFragment = (
  body: HTMLElement, schema: Schema, selector: string, point?: { node: Text },
): DocumentFragment => {
  schema.release?.(body);
  if (schema.blockSelector !== selector) adaptBlocks(body, schema, selector);
  const fragment = sanitizeFragment(body, schema, point ?? {});
  wrapLooseContent(fragment, schema, point?.node);
  return fragment;
};
