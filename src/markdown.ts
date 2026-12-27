import type { MarkdownAdapter } from './core/types';
import { parseMarkdown } from './markdown/parse';
import { serializeMarkdown } from './markdown/serialize';

export const Markdown: MarkdownAdapter = {
  createMarkdownMethods(document) {
    return {
      setMarkdown(source, options) {
        const fragment = document.read((_, schema) => parseMarkdown(source, document.ownerDocument, schema));
        document.replace(fragment, options);
      },
      getMarkdown() {
        return document.read(serializeMarkdown);
      },
    };
  },
};
