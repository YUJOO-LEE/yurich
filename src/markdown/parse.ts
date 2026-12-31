import { Lexer, type MarkedToken, type Token } from 'marked';
import type { Schema } from '../core/document/schema';

const entity = /&(?:#[0-9]+|#x[\da-f]+|[a-z][a-z\d]*);/gi;
type EntityDecoder = HTMLTextAreaElement & { setHTML?(html: string): void };

export function parseMarkdown(markdown: string, document: Document, schema: Schema): DocumentFragment {
  const fragment = document.createElement('template').content;
  const inert = fragment.ownerDocument;
  let decoder: EntityDecoder | undefined;

  const decode = (value: string): string => value.replace(entity, reference => {
    decoder ??= inert.createElement('textarea');
    if (decoder.setHTML) decoder.setHTML(reference);
    else decoder.innerHTML = reference;
    return decoder.textContent ?? '';
  });

  function element(parent: ParentNode, tag: string, children?: readonly Token[]): HTMLElement {
    const node = inert.createElement(tag);
    if (children?.length) append(node, children);
    parent.append(node);
    return node;
  }

  function append(parent: ParentNode, tokens: readonly Token[]): void {
    // The lexer runs without custom tokenizers.
    for (const token of tokens as readonly MarkedToken[]) {
      switch (token.type) {
        case 'space':
        case 'def':
          break;
        case 'paragraph': element(parent, 'p', token.tokens); break;
        case 'heading': element(parent, `h${token.depth}`, token.tokens); break;
        case 'blockquote': element(parent, 'blockquote', token.tokens); break;
        case 'strong': element(parent, 'strong', token.tokens); break;
        case 'em': element(parent, 'em', token.tokens); break;
        case 'del': element(parent, 's', token.tokens); break;
        case 'br': element(parent, 'br'); break;
        case 'hr': element(parent, 'hr'); break;
        case 'codespan': element(parent, 'code').textContent = token.text; break;
        case 'escape': parent.append(token.text); break;
        case 'text':
          if (token.tokens) append(parent, token.tokens);
          else parent.append(decode(token.text).replaceAll('\n', ' '));
          break;
        case 'code': {
          const pre = element(parent, 'pre');
          if (token.lang) pre.dataset.language = token.lang.split(/\s/)[0];
          const code = element(pre, 'code');
          // The lexer retains the terminal newline when the fence ends in a blank line.
          code.textContent = token.text && !token.text.endsWith('\n') ? token.text + '\n' : token.text;
          break;
        }
        case 'link': {
          const link = element(parent, 'a', token.tokens);
          link.setAttribute('href', token.autolink ? token.href : decode(token.href));
          break;
        }
        case 'list': element(parent, token.ordered ? 'ol' : 'ul', token.items); break;
        case 'list_item': {
          // The lexer leaves the marker as text when a task has no label.
          const tasks = schema.blocks.get('li')?.task;
          const marker = token.tokens[0];
          const empty = tasks && !token.task && (marker?.type === 'text' || marker?.type === 'paragraph') &&
            /^\[[ xX]\]\s*$/.test(marker.raw);
          const item = element(parent, 'li', empty ? token.tokens.slice(1) : token.tokens);
          if (empty && !item.firstChild) item.append(inert.createElement('br'));
          if (tasks && (token.task || empty)) {
            item.dataset.checked = String(empty ? /x/i.test(marker.raw) : !!token.checked);
          }
          break;
        }
        case 'checkbox':
          if (!schema.blocks.get('li')?.task) parent.append(token.checked ? '[x] ' : '[ ] ');
          break;
        case 'image': {
          const alt = decode(token.text);
          if (!schema.image) {
            parent.append(alt);
            break;
          }
          const image = inert.createElement('img');
          const src = schema.image.attrs.src(decode(token.href), image);
          if (src) {
            image.src = src;
            image.alt = alt;
            parent.append(image);
          } else parent.append(alt);
          break;
        }
        case 'table': {
          if (!schema.blocks.has('table')) {
            parent.append(token.raw);
            break;
          }
          const table = element(parent, 'table');
          const head = element(element(table, 'thead'), 'tr');
          for (const cell of token.header) element(head, 'th', cell.tokens);
          const body = element(table, 'tbody');
          for (const row of token.rows) {
            const tr = element(body, 'tr');
            for (const cell of row) element(tr, 'td', cell.tokens);
          }
          break;
        }
        case 'html':
          parent.append(token.raw);
          break;
      }
    }
  }

  append(fragment, Lexer.lex(markdown, { gfm: true }));
  return fragment;
}
