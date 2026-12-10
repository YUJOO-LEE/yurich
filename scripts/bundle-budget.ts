import { gzipSync } from 'node:zlib';
import type { Plugin } from 'vite';

const coreBudgets = { 'index.mjs': 12_800, 'index.cjs': 11_500 };
const markdownModule = /[/\\](?:node_modules[/\\]marked(?:[/\\]|$)|src[/\\]markdown(?:\.ts$|[/\\]))/;

export const bundleBudget = (): Plugin => ({
  name: 'yurich:bundle-budget',
  enforce: 'post',
  generateBundle(options, bundle) {
    const entry = options.format === 'es' ? 'index.mjs' : 'index.cjs';
    if (bundle[entry]?.type !== 'chunk') this.error(`Missing core bundle: ${entry}`);

    const visited = new Set<string>();
    let gzipBytes = 0;
    const visit = (fileName: string): void => {
      if (fileName === 'marked' || fileName.startsWith('marked/')) {
        this.error(`${entry} imports ${fileName}. Keep the Markdown parser in yurich/markdown.`);
      }
      if (visited.has(fileName)) return;
      const chunk = bundle[fileName];
      if (chunk?.type !== 'chunk') return;

      const markdown = chunk.moduleIds.find(id => markdownModule.test(id));
      if (markdown) this.error(`${entry} includes ${markdown}. Keep Markdown in yurich/markdown.`);

      visited.add(fileName);
      gzipBytes += gzipSync(chunk.code).byteLength;
      for (const imported of [...chunk.imports, ...chunk.dynamicImports]) visit(imported);
    };
    visit(entry);

    const budget = coreBudgets[entry];
    if (gzipBytes > budget) this.error(`${entry} is ${gzipBytes} bytes gzip, above its ${budget} byte budget.`);
    this.info(`${entry}: ${gzipBytes}/${budget} bytes gzip including reachable chunks.`);
  },
});
