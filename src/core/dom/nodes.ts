import { endsBlock, isBlock, type Schema } from '../document/schema';

export const isIndentation = (node: Node): boolean =>
  node instanceof Text && /^[\t\n\f\r ]*$/.test(node.data);

export type Part = HTMLElement | ChildNode[];

// Separate consecutive inline runs from child blocks before moving them.
export const partsOf = (parent: HTMLElement | DocumentFragment, schema: Schema): Part[] => {
  const parts: Part[] = [];
  let inline: ChildNode[] | undefined;
  for (let child = parent.firstChild; child; child = child.nextSibling) {
    if (isBlock(child, schema)) {
      parts.push(child);
      inline = undefined;
    } else {
      if (!inline) parts.push(inline = []);
      inline.push(child);
    }
  }
  return parts;
};

export const paragraph = (parent: HTMLElement | DocumentFragment, run: ChildNode[], tag = 'p') => {
  const p = parent.ownerDocument.createElement(tag);
  parent.insertBefore(p, run[0]);
  p.append(...run);
  return p;
};

export const wrapLooseContent = (
  parent: HTMLElement | DocumentFragment, schema: Schema, marker?: Node, dirty?: Set<Node | MutationRecord>,
): void => {
  const parts = partsOf(parent, schema);
  for (const run of parts) {
    if (!Array.isArray(run)) continue;
    // Whitespace between blocks is formatting. On its own it is editable content.
    if (!run.every(isIndentation) || parts.length === 1) {
      const block = paragraph(parent, run);
      dirty?.add(block);
    } else {
      for (const node of run) if (node !== marker) node.remove();
    }
  }
};

export const renameElement = (el: Element, tag: string): HTMLElement => {
  const renamed = el.ownerDocument.createElement(tag);
  // Alignment survives block conversion. Node-specific metadata belongs to the old tag.
  const style = el.getAttribute('style');
  if (style) renamed.setAttribute('style', style);
  renamed.append(...el.childNodes);
  el.replaceWith(renamed);
  return renamed;
};

export const isAtomic = (node: Node): boolean => {
  const el = node instanceof HTMLElement ? node : node.parentElement;
  return el?.contentEditable === 'false';
};

export const unwrap = (el: Element): void => {
  el.replaceWith(...el.childNodes);
};

// Named controls can shadow both localName and childNodes on a form.
export const tagName = (node: Element): string => node instanceof HTMLFormElement ? 'form' : node.localName;

export const readChildren = (element: Element): NodeListOf<ChildNode> =>
  Reflect.get(Node.prototype, 'childNodes', element);

export const topLevelChild = (root: Node, node: Node | null): Node | null => {
  while (node && node.parentNode !== root) node = node.parentNode;
  return node;
};

export const isListTag = (tag: string): tag is 'ol' | 'ul' => tag === 'ol' || tag === 'ul';

export const isList = (node: Node | null): node is HTMLElement =>
  node instanceof HTMLElement && isListTag(node.localName);

export const sameAttributes = (a: Element, b: Element): boolean =>
  a.attributes.length === b.attributes.length &&
  a.getAttributeNames().every(name => a.getAttribute(name) === b.getAttribute(name));

export const repairBreak = (node: ChildNode, schema: Schema): void => {
  const next = node.nextSibling;
  if (node.nodeName === 'BR' || node.nodeValue?.endsWith('\n')) {
    if (next instanceof Text && !next.length) next.remove();
    if (endsBlock(node, schema)) node.after(document.createElement('br'));
  } else if (next?.nodeName === 'BR' && !next.nextSibling) next.remove();
};
