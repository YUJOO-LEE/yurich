import { resolve } from 'node:path';

const src = resolve(import.meta.dirname, '../src');

export const entries = {
  index: resolve(src, 'index.ts'),
  toolbar: resolve(src, 'react/toolbar/useToolbarButton.ts'),
  image: resolve(src, 'extensions/image/index.ts'),
  suggestion: resolve(src, 'extensions/suggestion/index.ts'),
  'task-list': resolve(src, 'extensions/task-list/index.ts'),
  table: resolve(src, 'extensions/table/index.ts'),
  'code-highlight': resolve(src, 'extensions/code-highlight/index.ts'),
  markdown: resolve(src, 'markdown/index.ts'),
};
