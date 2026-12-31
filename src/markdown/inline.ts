import type { Schema } from '../core/document/schema';

type Inline = string | { text: string; opening?: string; closing?: string };

const sourceOf = (inline: Inline): string => typeof inline === 'string' ? inline : inline.text;

const entity = (character: string): string => `&#${character.codePointAt(0)};`;

const escapeText = (text: string): string => text
  .replace(/[\\`*_[\]<>~|]/g, '\\$&')
  .replace(/&(?=(?:#(?:x[\da-f]+|\d+)|[a-z][a-z\d]*);)/gi, '\\&')
  .replace(/https?(?=:\/\/)|www(?=\.)/gi, match => `${match}\\`)
  .replace(/([\w.+-])@(?=[\w-]+\.[\w.-]+)/g, '$1\\@');

export function codeFence(text: string, minLength: number): string {
  let length = minLength;
  for (const run of text.matchAll(/`+/g)) length = Math.max(length, run[0].length + 1);
  return '`'.repeat(length);
}

function inlineCode(text: string): string {
  const value = text.replace(/\r\n?|\n/g, ' ');
  if (!value) return '';
  const fence = codeFence(value, 1);
  const pad = value.startsWith('`') || value.endsWith('`') || (value.startsWith(' ') && value.endsWith(' ') && !!value.trim());
  return pad ? `${fence} ${value} ${fence}` : `${fence}${value}${fence}`;
}

export function serializeInlineCode(node: Element, text = node.textContent): string {
  if (!text.includes('\\|') || !node.closest('td,th')) return inlineCode(text);
  // GFM consumes one backslash before a pipe, even in code. Move just that pipe outside the span.
  let output = '';
  let start = 0;
  for (const match of text.matchAll(/\\[\\|]/g)) {
    if (match[0] !== '\\|') continue;
    output += inlineCode(text.slice(start, match.index + 1)) + '\\|';
    start = match.index + 2;
  }
  return output + inlineCode(text.slice(start));
}

function emphasis(text: string, marker: string): Inline {
  const start = text.length - text.trimStart().length;
  const end = text.trimEnd().length;
  if (start >= end) return text;
  return {
    text: text.slice(0, start) + marker + text.slice(start, end) + marker + text.slice(end),
    opening: start === 0 ? marker : undefined,
    closing: end === text.length ? marker : undefined,
  };
}

const destination = (href: string): string => {
  const safe = href.replaceAll('&', '&amp;');
  return /[\s()<>\\]/.test(safe) ? `<${safe.replace(/[<>\\]/g, '\\$&')}>` : safe;
};

function delimiter(tag: string | undefined, nextMarker: string | undefined): string | undefined {
  const alternate = nextMarker?.startsWith('*') || nextMarker?.startsWith('~');
  if (tag === 'strong') return alternate ? '__' : '**';
  if (tag === 'em') return alternate ? '_' : '*';
  if (tag === 's') return '~~';
}

function renderNode(node: Node, schema: Schema, nextMarker?: string): Inline {
  if (node.nodeType === Node.TEXT_NODE) return escapeText((node.textContent ?? '').replace(/\r\n?|\n/g, ' '));
  if (!(node instanceof Element) || node instanceof HTMLFormElement || schema.isDroppedTag(node.localName)) return '';
  if (node.localName === 'br') return '\\\n';
  if (node.localName === 'img' && schema.image) {
    const { src, alt = '' } = Object.fromEntries(schema.markAttributes(node, schema.image));
    if (!src) return '';
    // Image labels retain Markdown escapes that plain text tokens would consume.
    const label = alt.replace(/[\\`*_[\]<>~|&\r\n]/g, entity);
    // Brackets in the URL would also delimit an enclosing link's label.
    const url = destination(src).replace(/[`[\]]/g, entity);
    return `![${label}](${url})`;
  }

  const mark = schema.mark(node);
  if (mark?.tag === 'code') return serializeInlineCode(node);
  const marker = delimiter(mark?.tag, nextMarker);
  const content = renderChildren(node.childNodes, schema, marker ?? nextMarker);
  if (marker) return emphasis(sourceOf(content), marker);
  if (mark?.tag === 'a') {
    const href = schema.markAttributes(node, mark).find(([name]) => name === 'href')?.[1];
    const text = sourceOf(content);
    if (href && text) return `[${text}](${destination(href)})`;
  }
  return content;
}

const firstWordCharacter = /^[^\p{P}\p{S}\s]/u;
const lastWordCharacter = /[^\p{P}\p{S}\s]$/u;

function renderChildren(nodes: ArrayLike<Node>, schema: Schema, enclosingMarker?: string): Inline {
  const pieces: string[] = [];
  let next = '';
  let opening: string | undefined;
  let closing: string | undefined;

  // The following delimiter determines which emphasis marker can close here.
  for (let index = nodes.length - 1; index >= 0; index--) {
    const inline = renderNode(nodes[index], schema, opening ?? enclosingMarker);
    let text = sourceOf(inline);
    if (!text) continue;
    const end = typeof inline === 'string' ? undefined : inline.closing;
    if (!next) closing = end;
    else {
      // A literal exclamation mark must not turn the following link into an image.
      if (next.startsWith('[')) text = text.replace(/!$/, '\\!');
      // CommonMark needs punctuation or whitespace outside an underscore or a delimiter facing punctuation.
      if (opening && (opening.startsWith('_') || /^[\p{P}\p{S}]/u.test(next.slice(opening.length)))) {
        text = text.replace(lastWordCharacter, entity);
      }
      if (end && (end.startsWith('_') || /[\p{P}\p{S}]$/u.test(text.slice(0, -end.length)))) {
        next = next.replace(firstWordCharacter, entity);
      }
      pieces.push(next);
    }
    next = text;
    opening = typeof inline === 'string' ? undefined : inline.opening;
  }

  const text = next + pieces.reverse().join('');
  return opening || closing ? { text, opening, closing } : text;
}

export const serializeInline = (nodes: ArrayLike<Node>, schema: Schema): string => sourceOf(renderChildren(nodes, schema));
