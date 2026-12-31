import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { entries } from './scripts/entries.ts';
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
  optimizeDeps: { entries: ['**/index.html', entries['code-highlight']] },
  plugins: [react(), createExampleModules(root), plugin],
  resolve: {
    alias: Object.entries(entries).map(([name, replacement]) => ({
      find: name === 'index' ? /^yurich$/ : 'yurich/' + name,
      replacement,
    })),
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
