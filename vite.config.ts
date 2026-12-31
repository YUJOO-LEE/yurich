import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { copyFileSync } from 'node:fs'
import dts from 'vite-plugin-dts'
import { bundleBudget } from './scripts/bundle-budget.ts'
import { entries } from './scripts/entries.ts'

export default defineConfig({
  plugins: [
    react(),
    dts({
      tsconfigPath: resolve(import.meta.dirname, 'tsconfig.app.json'),
      include: ['src'],
      rollupTypes: true,
      // CommonJS consumers need declarations TypeScript reads as CommonJS
      afterBuild: () => {
        for (const name of Object.keys(entries)) {
          copyFileSync(resolve(import.meta.dirname, `dist/${name}.d.ts`), resolve(import.meta.dirname, `dist/${name}.d.cts`));
        }
      },
    }),
    bundleBudget(),
  ],
  build: {
    license: { fileName: 'THIRD-PARTY-LICENSES.md' },
    target: ['chrome107', 'edge107', 'firefox104', 'safari16'],
    lib: {
      entry: entries,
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
