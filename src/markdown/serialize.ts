import type { Schema } from '../core/document/schema';
import { codeFence, serializeInline, serializeInlineCode } from './inline';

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

function taskMarker(item: Element): string {
  const checked = item.getAttribute('data-checked');
  if (checked === null) return '';
  return checked === 'true' ? '[x] ' : '[ ] ';
}

export function serializeMarkdown(root: HTMLElement | null, schema: Schema): string {
  const blockTag = (el: Element) => !schema.atom?.read(el) && schema.blocks.get(el.localName)?.tag;

  function list(element: Element, ordered: boolean): string {
    const items = Array.from(element.children).filter(child => blockTag(child) === 'li');
    const loose = items.some(item => Array.from(item.children).some(child => blockTag(child) === 'p'));
    return items
      .map((item, index) => {
        const task = taskMarker(item);
        const marker = ordered ? `${index + 1}.` : '-';
        const indent = ' '.repeat(marker.length + 1);
        const [first, ...rest] = (task + flow(item, task ? 'task' : 'list')).split('\n');
        return [first ? `${marker} ${first}` : marker, ...rest.map(line => line ? indent + line : '')].join('\n');
      }).join(loose ? '\n\n' : '\n');
  }

  function block(element: Element, kind: string, inCell: boolean): string {
    // GFM cells only parse inline Markdown. Block markers would become literal text.
    if (inCell && kind !== 'pre') {
      const task = kind === 'li' ? taskMarker(element) : '';
      return task + flow(element, 'cell');
    }
    switch (kind) {
      case 'ul': return list(element, false);
      case 'ol': return list(element, true);
      case 'blockquote': return flow(element).split('\n').map(line => line ? `> ${line}` : '>').join('\n');
      case 'table': {
        if (!(element instanceof HTMLTableElement)) return '';
        const value = (cell: HTMLTableCellElement) => flow(cell, 'cell')
          .replace(/\\?\n+/g, ' ').replace(/\\[\\|]|\|/g, part => part === '|' ? '\\|' : part);
        // GFM drops spans. Keep each value under its original column without expanding covered rows.
        const layout = element.querySelector('[rowspan],[colspan]') && schema.table?.grid(element);
        const rows = layout ? layout.byRow.map(slots => {
          const row: string[] = [];
          for (const { cell, left } of slots) row[left] = value(cell);
          return row;
        }) : Array.from(element.rows, row => Array.from(row.cells, value));
        const width = layout ? layout.width : rows.reduce((size, row) => Math.max(size, row.length), 0);
        const caption = element.caption ? flow(element.caption) : '';
        if (!width) return caption;
        rows[0].length = width;
        rows.splice(1, 0, Array(width).fill('---'));
        return (caption ? caption + '\n\n' : '') + rows.map(row => '| ' + row.join(' | ') + ' |').join('\n');
      }
      case 'pre': {
        // Browsers can insert a break instead of a newline when editing a pre.
        const code = element.querySelector('br') ? element.cloneNode(true) as Element : element;
        if (code !== element) code.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
        let value = code.textContent ?? '';
        if (code !== element && (value === '\n' || value.endsWith('\n\n'))) {
          let last: Node = element;
          while (last.lastChild) last = last.lastChild;
          if (last instanceof HTMLBRElement) value = value.slice(0, -1);
        }
        if (inCell) return serializeInlineCode(element, value.replace(/\n$/, ''));
        const fence = codeFence(value, 3);
        const language = schema.blocks.get('pre')?.read && element.getAttribute('data-language');
        if (value && !value.endsWith('\n')) value += '\n';
        return `${fence}${language ?? ''}\n${value}${fence}`;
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

  function flow(parent: ParentNode, context?: 'list' | 'task' | 'cell'): string {
    const inlineNodes: Node[] = [];
    let output = '';
    let afterInline = false;

    function push(text: string, kind?: string): void {
      if (!text) return;
      if (context === 'cell') {
        if (output) output += ' ';
      } else if (context && (kind === 'ol' || kind === 'ul') && (!output || afterInline)) output += '\n';
      else if (output) output += '\n\n';
      // A block marker after [x] on the same line would become literal task text.
      else if (context === 'task' && kind && kind !== 'p') output += '\n';
      output += text;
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
        push(block(node, kind, context === 'cell'), kind);
        afterInline = false;
      } else inlineNodes.push(node);
    }
    flushInline();
    return output;
  }

  return root ? flow(root) : '';
}
