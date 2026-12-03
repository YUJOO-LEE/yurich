import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { copyFileSync } from 'fs'
import dts from 'vite-plugin-dts'

export default defineConfig({
  plugins: [react(), dts({
      tsconfigPath: resolve(import.meta.dirname, 'tsconfig.app.json'),
      include: ['src'],
      rollupTypes: true,
      // CommonJS consumers need declarations TypeScript reads as CommonJS
      afterBuild: () => copyFileSync(resolve(import.meta.dirname, 'dist/index.d.ts'), resolve(import.meta.dirname, 'dist/index.d.cts')),
    })],
  build: {
    target: ['chrome107', 'edge107', 'firefox104', 'safari16'],
    lib: {
      entry: resolve(import.meta.dirname, 'src/index.ts'),
      name: 'TextEditor',
      formats: ['es', 'cjs'],
      fileName: (format) => `index.${format === 'es' ? 'mjs' : 'cjs'}`,
    },
    rolldownOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
        },
      },
    },
  },
})
