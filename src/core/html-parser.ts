// Retain comments for history offsets. The browser removes unsafe markup before Yurich applies its schema.
const parserOptions = { sanitizer: { comments: true } };

const context: typeof globalThis & { trustedTypes?: { defaultPolicy: object | null } } = globalThis;

export const parseHTMLDocument = (html: string): Document => {
  const parser: typeof Document & { parseHTML?(html: string, options: typeof parserOptions): Document } = Document;
  if (parser.parseHTML && !context.trustedTypes?.defaultPolicy) return parser.parseHTML(html, parserOptions);
  return new DOMParser().parseFromString(html, 'text/html');
};

export const parseHTMLTemplate = (document: Document, html: string): DocumentFragment => {
  const template: HTMLTemplateElement & { setHTML?(html: string, options: typeof parserOptions): void } =
    document.createElement('template');
  if (template.setHTML && !context.trustedTypes?.defaultPolicy) template.setHTML(html, parserOptions);
  else template.innerHTML = html;
  return template.content;
};
