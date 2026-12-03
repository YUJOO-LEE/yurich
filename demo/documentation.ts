import { join } from 'node:path';
import type { Plugin } from 'vite';
import { createDocumentationAssets } from './documentation/assets.ts';
import { createDocumentationContent } from './documentation/content.ts';
import { renderPage } from './documentation/page.ts';
import { createDocumentationSite } from './documentation/routes.ts';

export function createDocumentation(root: string, base: string) {
  const site = createDocumentationSite(root, base);
  const content = createDocumentationContent(site);
  const { pages, read } = site;
  const pageFiles = new Map(pages.map(page => [page.filename, page]));
  const virtualFiles = new Map(pages.filter(page => page.filename !== join(root, page.template))
    .map(page => [page.filename, page]));
  const assets = createDocumentationAssets(site, content);

  const plugin: Plugin = {
    name: 'yurich-documentation',
    resolveId(id) {
      if (virtualFiles.has(id)) return id;
    },
    load(id) {
      const page = virtualFiles.get(id);
      if (page) return read(page.template);
    },
    configureServer(server) {
      server.watcher.add(join(root, 'docs'));
      server.middlewares.use(async (request, response, next) => {
        if (request.method !== 'GET' && request.method !== 'HEAD') return next();
        const url = new URL(request.url ?? '/', 'http://localhost');
        if (!url.pathname.startsWith(base)) return next();
        const pathname = '/' + url.pathname.slice(base.length);
        const asset = assets.get(pathname);
        const page = virtualFiles.get(join(root, pathname.endsWith('/') ? pathname + 'index.html' : pathname));
        try {
          if (asset) {
            response.setHeader('Content-Type', asset.contentType + '; charset=utf-8');
            response.end(request.method === 'HEAD' ? undefined : asset.render());
            return;
          }

          if (page) {
            const template = read(page.template);
            const html = await server.transformIndexHtml(page.pathname + 'index.html', template, request.url);
            response.setHeader('Content-Type', 'text/html; charset=utf-8');
            response.end(request.method === 'HEAD' ? undefined : html);
            return;
          }

          if (!pathname.endsWith('/') && virtualFiles.has(join(root, pathname, 'index.html'))) {
            response.writeHead(302, { Location: url.pathname + '/' + url.search });
            response.end();
            return;
          }
          next();
        } catch (error) {
          next(error);
        }
      });
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, { filename }) {
        const page = pageFiles.get(filename);
        return page ? renderPage(site, content, html, page) : html;
      },
    },
    generateBundle() {
      for (const [pathname, asset] of assets) {
        this.emitFile({
          type: 'asset',
          fileName: pathname.slice(1),
          source: asset.render(),
        });
      }
    },
  };

  return { plugin, input: pages.map(page => page.filename) };
}
