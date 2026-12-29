import type { Schema } from '../core/schema';
import { codeFence, serializeInline } from './inline';

const escapeBlockStart = (text: string): string => text
  .replace(/^([-=])(?=[ \t]*\1(?:[ \t]*\1)*[ \t]*$)/gm, '\\$1')
  .replace(/^(#{1,6}|[-+])(?=[ \t]|$)/gm, '\\$1')
  .replace(/^(\d{1,9})([.)])(?=[ \t]|$)/gm, '$1\\$2');

function cleanInline(text: string): string {
  let end = text.length;
  while (end > 0) {
    const last = text[end - 1];
    if (last === ' ' || last === '\t') end--;
    else if (last === '\n' && text[end - 2] === '\\') end -= 2;
    else break;
  }
  return text.slice(0, end).trim();
}

export function serializeMarkdown(root: HTMLElement | null, schema: Schema): string {
  const blockTag = (el: Element) => !schema.atom?.read(el) && schema.blocks.get(el.localName)?.tag;

  function list(element: Element, ordered: boolean): string {
    const items = Array.from(element.children).filter(child => blockTag(child) === 'li');
    const loose = items.some(item => Array.from(item.children).some(child => blockTag(child) === 'p'));
    return items
      .map((item, index) => {
        const marker = ordered ? `${index + 1}.` : '-';
        const indent = ' '.repeat(marker.length + 1);
        const [first, ...rest] = flow(item, true).split('\n');
        return [first ? `${marker} ${first}` : marker, ...rest.map(line => line ? indent + line : '')].join('\n');
      }).join(loose ? '\n\n' : '\n');
  }

  function block(element: Element, kind: string): string {
    switch (kind) {
      case 'ul': return list(element, false);
      case 'ol': return list(element, true);
      case 'blockquote': return flow(element).split('\n').map(line => line ? `> ${line}` : '>').join('\n');
      case 'pre': {
        const value = (element.textContent ?? '').replace(/\n$/, '');
        const fence = codeFence(value, 3);
        return `${fence}\n${value}\n${fence}`;
      }
      case 'hr': return '---';
      default: {
        const text = flow(element);
        if (!/^h[1-6]$/.test(kind)) return text;
        const heading = text.replace(/(^|[ \t])(#+)$/, '$1\\$2');
        return `${'#'.repeat(Number(kind[1]))} ${heading}`.trimEnd();
      }
    }
  }

  function flow(parent: ParentNode, listItem = false): string {
    const inlineNodes: Node[] = [];
    let output = '';
    let afterInline = false;

    function push(text: string, nestedList = false): void {
      if (text) output += (output ? (listItem && afterInline && nestedList ? '\n' : '\n\n') : '') + text;
    }

    function flushInline(): void {
      if (!inlineNodes.length) return;
      const text = escapeBlockStart(cleanInline(serializeInline(inlineNodes, schema)));
      inlineNodes.length = 0;
      if (text) {
        push(text);
        afterInline = true;
      }
    }

    for (const node of parent.childNodes) {
      const kind = node instanceof Element && blockTag(node);
      if (kind && node instanceof Element) {
        flushInline();
        push(block(node, kind), kind === 'ol' || kind === 'ul');
        afterInline = false;
      } else inlineNodes.push(node);
    }
    flushInline();
    return output;
  }

  return root ? flow(root) : '';
}
