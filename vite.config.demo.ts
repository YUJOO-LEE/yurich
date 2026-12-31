import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { createDocumentation } from './demo/documentation/plugin.ts';
import { createExampleModules } from './demo/examples/plugin.ts';

const root = fileURLToPath(new URL('./demo/', import.meta.url));
const base = '/yurich/';
const { plugin, input } = createDocumentation(root, base);

export default defineConfig({
  root,
  // The library test server uses Vite's default cache from the same package root.
  cacheDir: '../node_modules/.vite-demo',
  // The virtual code example imports the highlighter after Vite's initial HTML scan.
  optimizeDeps: { entries: ['**/index.html', '../src/code-highlight.ts'] },
  plugins: [react(), createExampleModules(root), plugin],
  resolve: {
    alias: {
      'yurich/toolbar': fileURLToPath(new URL('./src/toolbar.ts', import.meta.url)),
      'yurich/task-list': fileURLToPath(new URL('./src/task-list.ts', import.meta.url)),
      'yurich/table': fileURLToPath(new URL('./src/table.ts', import.meta.url)),
      'yurich/code-highlight': fileURLToPath(new URL('./src/code-highlight.ts', import.meta.url)),
      'yurich/suggestion': fileURLToPath(new URL('./src/suggestion.ts', import.meta.url)),
      'yurich/image': fileURLToPath(new URL('./src/image.ts', import.meta.url)),
      yurich: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
    },
  },
  base,
  appType: 'mpa',
  build: {
    target: ['chrome107', 'edge107', 'firefox104', 'safari16'],
    outDir: fileURLToPath(new URL('./dist-demo/', import.meta.url)),
    emptyOutDir: true,
    rolldownOptions: { input },
  },
});
