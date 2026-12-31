import { dirname } from 'node:path';
import { gzipSync } from 'node:zlib';
import { normalizePath, type Plugin } from 'vite';
import { entries } from './entries.ts';

const coreBudget = 14_600;
const optionalDirectories = Object.values(entries)
  .filter(file => file !== entries.index && file !== entries.markdown)
  .map(file => normalizePath(dirname(file)) + '/');
const highlighter = /[/\\]node_modules[/\\]highlight\.js[/\\]/;
const markdownModule = /[/\\](?:node_modules[/\\]marked(?:[/\\]|$)|src[/\\]markdown[/\\])/;

export const bundleBudget = (): Plugin => ({
  name: 'yurich:bundle-budget',
  enforce: 'post',
  generateBundle(options, bundle) {
    const entry = options.format === 'es' ? 'index.mjs' : 'index.cjs';
    if (bundle[entry]?.type !== 'chunk') this.error(`Missing core bundle: ${entry}`);

    const visited = new Set<string>();
    let gzipBytes = 0;
    const visit = (fileName: string): void => {
      if (fileName === 'highlight.js' || fileName.startsWith('highlight.js/')) {
        this.error(`Keep the syntax highlighter out of ${entry}.`);
      }
      if (fileName === 'marked' || fileName.startsWith('marked/')) {
        this.error(`${entry} imports ${fileName}. Keep the Markdown parser in yurich/markdown.`);
      }
      if (visited.has(fileName)) return;
      const chunk = bundle[fileName];
      if (chunk?.type !== 'chunk') return;

      const markdown = chunk.moduleIds.find(id => markdownModule.test(id));
      if (markdown) this.error(`${entry} includes ${markdown}. Keep Markdown in yurich/markdown.`);
      if (chunk.moduleIds.some(id => highlighter.test(id) || optionalDirectories.some(dir => id.startsWith(dir)))) {
        this.error(`Keep optional extensions out of ${entry}.`);
      }

      visited.add(fileName);
      gzipBytes += gzipSync(chunk.code).byteLength;
      for (const imported of [...chunk.imports, ...chunk.dynamicImports]) visit(imported);
    };
    visit(entry);

    if (gzipBytes > coreBudget) this.error(`${entry} is ${gzipBytes} bytes gzip, above its ${coreBudget} byte budget.`);
    this.info(`${entry}: ${gzipBytes}/${coreBudget} bytes gzip including reachable chunks.`);
  },
});
