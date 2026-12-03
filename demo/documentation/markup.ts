import highlight from 'highlight.js';
import { Marked, type Token, type Tokens } from 'marked';

export const escapeHtml = (value: string) => value
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export const plainText = (value: string) => value.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replaceAll('`', '').replaceAll('**', '');
export const interpolate = (template: string, slots: Record<string, string>) =>
  template.replace(/\{\{([a-zA-Z]+)\}\}/g, (_, key) => slots[key] ?? '');

export const icon = (svg: string) => '<span class="ui-icon" aria-hidden="true">' + svg + '</span>';

export function heading(text: string) {
  const explicit = /^(.*?) \{#([a-z0-9-]+)\}$/.exec(text);
  return explicit
    ? { label: explicit[1], id: explicit[2] }
    : { label: text, id: text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') };
}

export const markdown = new Marked({
  renderer: {
    heading({ depth, text }) {
      const { label, id } = heading(text);
      return '<h' + depth + ' id="' + id + '">' + escapeHtml(label) + '</h' + depth + '>\n';
    },
    code({ text, lang }) {
      const language = lang?.trim().split(/\s+/)[0];
      const syntax = language === 'tsx' ? 'typescript' : language;
      const content = syntax && highlight.getLanguage(syntax)
        ? highlight.highlight(text, { language: syntax, ignoreIllegals: true }).value
        : escapeHtml(text);
      const languageClass = language ? ' class="language-' + escapeHtml(language) + '"' : '';
      return '<pre><code' + languageClass + '>' + content + '\n</code></pre>\n';
    },
  },
});
export const subheadings = (tokens: Token[]) => tokens.flatMap(token => token.type === 'heading' && token.depth === 2
  ? [heading(token.text)]
  : []);

export const renderMarkdown = (tokens: Token[]) => markdown.parser(tokens, { ...markdown.defaults, async: false });
export const htmlToken = (text: string): Tokens.HTML => ({ type: 'html', raw: text, text, pre: false, block: true });
