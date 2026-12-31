import { test as base, type Page } from '@playwright/test';
import type { ImageOptions } from '../../../../src/extensions/image';
import { caret, openHarness } from '../../../harness/helpers';

export const url = 'https://media.example.test/cover.png';
export const image = `<img src="${url}" alt="">`;

declare global {
  interface Window {
    errors: string[];
    batches: string[][];
    pending: { names: string[]; resolve: (urls: string[]) => void; reject: (error: Error) => void; signal: AbortSignal }[];
    allowImage: boolean;
    photo: Blob;
  }
}

export const test = base.extend({
  page: async ({ page }, provide) => {
    await page.route('https://media.example.test/**', route => route.fulfill({
      contentType: 'image/png', path: 'demo/public/favicon.png',
    }));
    await openHarness(page);
    await configureUploads(page);
    await page.evaluate(async () => {
      const { a } = window.harness.editors;
      const canvas = document.createElement('canvas');
      canvas.width = 40;
      canvas.height = 20;
      window.photo = await new Promise<Blob>(resolve => canvas.toBlob(blob => resolve(blob!)));
      a.setHTML('<p>가나다</p>', { history: false });
    });
    await caret(page, '가');
    await provide(page);
  },
});

export async function configureUploads(page: Page, options: Pick<ImageOptions, 'autoUpload'> = {}) {
  await page.evaluate(options => {
    const { editors: { a }, Image } = window.harness;
    window.pending = [];
    window.errors = [];
    window.allowImage = true;
    const extension = Image.configure({
      ...options,
      allowSource: () => window.allowImage,
      upload: (files, signal) => new Promise<string[]>((resolve, reject) => {
        window.pending.push({ names: files.map(file => file.name), resolve, reject, signal });
      }),
      onError: (_, file) => window.errors.push(file.name),
    });
    a.setOptions({ extensions: [...a.extensions.filter(ext => !ext.image), extension] });
  }, options);
}

export async function startUpload(page: Page) {
  await page.evaluate(() => window.harness.editors.a.execute('uploadImage', new File([window.photo], 'test', { type: 'image/png' })));
}

export async function startEmptyUpload(page: Page) {
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setHTML('');
    a.focus();
    getSelection()!.collapse(a.el, 0);
  });
  await startUpload(page);
}

export async function finishUpload(page: Page) {
  await page.evaluate(src => window.pending[0].resolve([src]), url);
}

export async function sendFiles(page: Page, type: 'paste' | 'drop' = 'paste') {
  await page.evaluate(kind => {
    const root = window.harness.editors.a.el!;
    const data = new DataTransfer();
    for (const name of ['one', 'two', 'three']) data.items.add(new File([window.photo], name, { type: 'image/png' }));
    data.items.add(new File(['text'], 'other', { type: 'text/plain' }));
    data.setData('text/html', '<b>duplicate</b>');
    const rect = root.getBoundingClientRect();
    const event = kind === 'paste' ? new ClipboardEvent(kind) : new DragEvent(kind, {
      clientX: rect.left + 1, clientY: rect.top + rect.height / 2,
    });
    Object.defineProperty(event, kind === 'paste' ? 'clipboardData' : 'dataTransfer', { value: data });
    root.dispatchEvent(event);
  }, type);
}
