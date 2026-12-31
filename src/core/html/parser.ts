type Context = typeof globalThis & { trustedTypes?: { defaultPolicy: object | null } };
type ParserOptions = { sanitizer: { comments: boolean } };

export const parseHTMLDocument = (html: string): Document => {
  const parser: typeof Document & { parseHTML?(html: string, options: ParserOptions): Document } = Document;
  // Keep comments for history offsets while letting the browser strip unsafe markup.
  if (parser.parseHTML && !(globalThis as Context).trustedTypes?.defaultPolicy) {
    return parser.parseHTML(html, { sanitizer: { comments: true } });
  }
  return new DOMParser().parseFromString(html, 'text/html');
};
