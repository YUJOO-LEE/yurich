import { isBlock, type Schema } from './schema';

export const wrapLooseContent = (parent: HTMLElement | DocumentFragment, schema: Schema, marker?: Node): HTMLElement[] => {
  const created: HTMLElement[] = [];
  let hasBlock = false;
  const run: ChildNode[] = [];
  const flush = (): void => {
    if (run.length === 0) return;
    // Whitespace between blocks is source formatting; whitespace on its own is what the user typed
    if (!hasBlock || run.some(node => node instanceof Element || node.textContent?.trim())) {
      const p = parent.ownerDocument.createElement('p');
      parent.insertBefore(p, run[0]);
      p.append(...run);
      created.push(p);
    } else {
      // Keep the temporary selection boundary until text nodes have been merged.
      for (const node of run) if (node !== marker) node.remove();
    }
    run.length = 0;
  };

  for (let child = parent.firstChild; child;) {
    const next = child.nextSibling;
    if (isBlock(child, schema)) {
      hasBlock = true;
      flush();
    } else if (child instanceof Element || child instanceof Text) run.push(child);
    else child.remove();
    child = next;
  }
  flush();

  return created;
};

export const renameElement = (el: Element, tag: string): HTMLElement => {
  const renamed = el.ownerDocument.createElement(tag);
  for (const { name, value } of el.attributes) renamed.setAttribute(name, value);
  renamed.append(...el.childNodes);
  el.replaceWith(renamed);
  return renamed;
};

export const unwrap = (el: Element): void => {
  el.replaceWith(...el.childNodes);
};

export const readChildren = (element: Element): NodeListOf<ChildNode> => {
  if (!(element instanceof HTMLFormElement)) return element.childNodes;
  // Named controls can shadow DOM properties on a form.
  const range = new Range();
  range.selectNodeContents(element);
  return range.cloneContents().childNodes;
};

export const topLevelChild = (root: Node, node: Node): Node | null => {
  let child: Node | null = node;
  while (child && child !== root && child.parentNode !== root) child = child.parentNode;
  return child === root ? null : child;
};

export const isList = (node: Node | null): node is HTMLElement =>
  node instanceof HTMLElement && (node.localName === 'ul' || node.localName === 'ol');

export const sameAttributes = (a: Element, b: Element): boolean => {
  if (a.attributes.length !== b.attributes.length) return false;
  for (const { name, value } of a.attributes) if (b.getAttribute(name) !== value) return false;
  return true;
};
