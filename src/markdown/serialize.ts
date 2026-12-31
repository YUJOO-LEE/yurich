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
        const checked = item.getAttribute('data-checked');
        const task = checked === null ? '' : (checked === 'true' ? '[x] ' : '[ ] ');
        const marker = ordered ? `${index + 1}.` : '-';
        const indent = ' '.repeat(marker.length + 1);
        const [first, ...rest] = (task + flow(item, true)).split('\n');
        return [first ? `${marker} ${first}` : marker, ...rest.map(line => line ? indent + line : '')].join('\n');
      }).join(loose ? '\n\n' : '\n');
  }

  function block(element: Element, kind: string): string {
    switch (kind) {
      case 'ul': return list(element, false);
      case 'ol': return list(element, true);
      case 'blockquote': return flow(element).split('\n').map(line => line ? `> ${line}` : '>').join('\n');
      case 'table': {
        if (!(element instanceof HTMLTableElement)) return '';
        const value = (cell: HTMLTableCellElement) => flow(cell)
          .replace(/\\?\n+/g, ' ').replace(/\\[\\|]|\|/g, part => part === '|' ? '\\|' : part);
        // GFM drops spans. Keep each value under its original column without expanding covered rows.
        const layout = element.querySelector('[rowspan],[colspan]') && schema.blocks.get('table')?.table?.grid(element);
        const rows = layout ? layout.byRow.map(slots => {
          const row: string[] = [];
          for (const { cell, left } of slots) row[left] = value(cell);
          return row;
        }) : Array.from(element.rows, row => Array.from(row.cells, value));
        const width = layout ? layout.width : rows.reduce((size, row) => Math.max(size, row.length), 0);
        if (!width) return '';
        rows[0].length = width;
        rows.splice(1, 0, Array(width).fill('---'));
        return rows.map(row => '| ' + row.join(' | ') + ' |').join('\n');
      }
      case 'pre': {
        // Browsers can insert a break instead of a newline when editing a pre.
        const code = element.querySelector('br') ? element.cloneNode(true) as Element : element;
        if (code !== element) code.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
        const value = (code.textContent ?? '').replace(/\n$/, '');
        const fence = codeFence(value, 3);
        const language = schema.blocks.get('pre')?.read && element.getAttribute('data-language');
        return `${fence}${language ?? ''}\n${value}\n${fence}`;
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
