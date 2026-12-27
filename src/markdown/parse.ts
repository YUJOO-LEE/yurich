import { Lexer, type MarkedToken, type Token } from 'marked';
import type { Schema } from '../core/schema';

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
          const code = element(element(parent, 'pre'), 'code');
          code.textContent = token.text ? token.text + '\n' : '';
          break;
        }
        case 'link': {
          const link = element(parent, 'a', token.tokens);
          link.setAttribute('href', token.autolink ? token.href : decode(token.href));
          break;
        }
        case 'list': element(parent, token.ordered ? 'ol' : 'ul', token.items); break;
        case 'list_item': element(parent, 'li', token.tokens); break;
        case 'checkbox': parent.append(token.checked ? '[x] ' : '[ ] '); break;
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
        case 'table':
        case 'html':
          parent.append(token.raw);
          break;
      }
    }
  }

  append(fragment, Lexer.lex(markdown, { gfm: true }));
  return fragment;
}
