import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { copyFileSync } from 'fs'
import dts from 'vite-plugin-dts'
import { bundleBudget } from './scripts/bundle-budget.ts'

const entry = {
  index: resolve(import.meta.dirname, 'src/index.ts'),
  toolbar: resolve(import.meta.dirname, 'src/toolbar.ts'),
  image: resolve(import.meta.dirname, 'src/image.ts'),
  suggestion: resolve(import.meta.dirname, 'src/suggestion.ts'),
  'task-list': resolve(import.meta.dirname, 'src/task-list.ts'),
  'table': resolve(import.meta.dirname, 'src/table.ts'),
  'code-highlight': resolve(import.meta.dirname, 'src/code-highlight.ts'),
  markdown: resolve(import.meta.dirname, 'src/markdown.ts'),
}

export default defineConfig({
  plugins: [react(), dts({
      tsconfigPath: resolve(import.meta.dirname, 'tsconfig.app.json'),
      include: ['src'],
      rollupTypes: true,
      // CommonJS consumers need declarations TypeScript reads as CommonJS
      afterBuild: () => {
        for (const name of Object.keys(entry)) {
          copyFileSync(resolve(import.meta.dirname, `dist/${name}.d.ts`), resolve(import.meta.dirname, `dist/${name}.d.cts`));
        }
      },
    }), bundleBudget()],
  build: {
    license: { fileName: 'THIRD-PARTY-LICENSES.md' },
    target: ['chrome107', 'edge107', 'firefox104', 'safari16'],
    lib: {
      entry,
      formats: ['es', 'cjs'],
      fileName: (format, entry) => `${entry}.${format === 'es' ? 'mjs' : 'cjs'}`,
    },
    rolldownOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      output: {
        // Compact ESM whitespace while keeping pure annotations for library consumers.
        minify: true,
        // Omit the synthetic Symbol.toStringTag on CommonJS exports.
        generatedCode: { symbols: false },
      },
    },
  },
})
