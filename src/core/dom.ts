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
  const range = document.createRange();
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

export const sameAttributes = (a: Element, b: Element): boolean =>
  a.attributes.length === b.attributes.length &&
  Array.from(a.attributes).every(attr => b.getAttribute(attr.name) === attr.value);
