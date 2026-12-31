import { isBlock, type Schema } from './schema';

export const wrapLooseContent = (parent: HTMLElement | DocumentFragment, schema: Schema, marker?: Node): HTMLElement[] => {
  const created: HTMLElement[] = [];
  let hasBlock = false;
  const run: ChildNode[] = [];
  const flush = (): void => {
    if (!run.length) return;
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
  if (node === root) return null;
  while (node && node.parentNode !== root) node = node.parentNode;
  return node;
};

export const isListTag = (tag: string): tag is 'ol' | 'ul' => tag === 'ol' || tag === 'ul';

export const isList = (node: Node | null): node is HTMLElement =>
  node instanceof HTMLElement && isListTag(node.localName);

export const sameAttributes = (a: Element, b: Element): boolean =>
  a.attributes.length === b.attributes.length &&
  a.getAttributeNames().every(name => a.getAttribute(name) === b.getAttribute(name));
