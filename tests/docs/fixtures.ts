import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test as base } from '@playwright/test';
import { createServer } from 'vite';

export const test = base.extend<object, { docsUrl: string }>({
  docsUrl: [async ({ browserName }, provide) => {
    const cacheDir = await mkdtemp(join(tmpdir(), 'yurich-docs-' + browserName + '-'));
    const server = await createServer({
      configFile: 'vite.config.demo.ts',
      cacheDir,
      server: { host: '127.0.0.1', port: 0, watch: null, ws: false },
    });
    try {
      await server.listen();
      const address = server.httpServer?.address();
      if (!address || typeof address === 'string') throw new Error('Documentation server has no TCP address');
      await provide('http://127.0.0.1:' + address.port + '/yurich/');
    } finally {
      await server.close();
      await rm(cacheDir, { recursive: true, force: true });
    }
  }, { scope: 'worker' }],
});
