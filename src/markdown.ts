import type { MarkdownAdapter } from './core/types';
import { parseMarkdown } from './markdown/parse';
import { serializeMarkdown } from './markdown/serialize';

export const Markdown: MarkdownAdapter = {
  createMarkdownMethods(document) {
    return {
      setMarkdown(source, options) {
        document.replace(parseMarkdown(source, document.ownerDocument), options);
      },
      getMarkdown() {
        return document.read(serializeMarkdown);
      },
    };
  },
};
