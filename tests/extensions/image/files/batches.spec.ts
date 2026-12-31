import { expect, type Page } from '@playwright/test';
import type { ImageOptions } from '../../../../src/extensions/image';
import { caret, execute, getHTML } from '../../../harness/helpers';
import { test, sendFiles, configureUploads, startUpload, url, image } from './fixtures';

test('switching to manual uploads during an edit keeps the new file local until save', async ({ page }) => {
  await page.evaluate(src => {
    const { editors: { a }, Image } = window.harness;
    window.batches = [];
    a.change(() => {
      a.execute('uploadImage', new File([window.photo], 'photo.png', { type: 'image/png' }));
      a.setOptions({ extensions: [Image.configure({
        autoUpload: false,
        async upload(files) {
          window.batches.push(files.map(file => file.name));
          return [src];
        },
      })] });
    });
  }, url);
  expect(await page.evaluate(() => [window.pending.length, window.batches])).toEqual([0, []]);
  await page.evaluate(() => window.harness.Image.uploadPending(window.harness.editors.a));
  expect(await page.evaluate(() => window.batches)).toEqual([['photo.png']]);
  expect(await getHTML(page)).toBe(`<p>가${image}나다</p>`);
});

test('one edit can insert two batches and save immediately without merging or repeating uploads', async ({ page }) => {
  const batches = await page.evaluate(async src => {
    const { editors: { a }, Image } = window.harness;
    const file = (name: string) => new File([window.photo], name, { type: 'image/png' });
    a.change(() => {
      a.execute('uploadImage', [file('one'), file('two')]);
      a.execute('uploadImage', file('three'));
    });
    const started = window.pending.map(request => request.names);
    const saved = Image.uploadPending(a);
    for (const request of window.pending) request.resolve(request.names.map(name => src + '?' + name));
    await saved;
    return [started, window.pending.length];
  }, url);
  expect(batches).toEqual([[['one', 'two'], ['three']], 2]);
  await expect(page.locator('.editor-a img[src^="https:"]')).toHaveCount(3);
});

async function multipartUploads(page: Page, options: Pick<ImageOptions, 'autoUpload'> = {}) {
  const requests: string[] = [];
  await page.route('**/test-images', route => {
    requests.push(route.request().postDataBuffer()!.toString('latin1'));
    return route.fulfill({ json: [{ src: url + '?first', width: 32, alt: '첫 사진' }, url + '?second'] });
  });
  await page.evaluate(({ src, options }) => {
    const { editors: { a }, Image } = window.harness;
    a.setOptions({ extensions: [Image.configure({
      ...options,
      async upload(files, signal) {
        const body = new FormData();
        for (const file of files) body.append('images', file);
        const response = await fetch('/test-images', { method: 'POST', body, signal });
        return response.json();
      },
    })] });
    a.setHTML(`<p>가<img src="${src}" alt="기존">나</p>`, { history: false });
  }, { src: url, options });
  return requests;
}

test('one immediate request sends all images in one insertion and keeps their order', async ({ page }) => {
  const requests = await multipartUploads(page, { autoUpload: true });
  await caret(page, '나');
  await page.evaluate(() => window.harness.editors.a.execute('uploadImage',
    ['first', 'second'].map(name => new File([window.photo], name, { type: 'image/png' }))));
  await expect.poll(() => requests.length).toBe(1);
  await page.evaluate(() => window.harness.Image.uploadPending(window.harness.editors.a));
  expect(requests).toHaveLength(1);
  expect(requests[0].match(/filename="[^"]+"/g)).toEqual(['filename="first"', 'filename="second"']);
  expect(await getHTML(page)).toBe(
    `<p>가<img src="${url}" alt="기존">나<img src="${url}?first" alt="첫 사진" width="32"><img src="${url}?second" alt=""></p>`);
});

test('one multipart submit sends remaining files in document order without uploading a previous URL', async ({ page }) => {
  const requests = await multipartUploads(page, { autoUpload: false });
  await caret(page, '나');
  await startUpload(page);
  await caret(page, '가');
  await page.evaluate(() => window.harness.editors.a.execute('uploadImage',
    ['first', 'deleted'].map(name => new File([window.photo], name, { type: 'image/png' }))));
  const local = page.locator('.editor-a img[src^="blob:"]');
  await expect(local).toHaveCount(3);
  await local.nth(1).click();
  await execute(page, 'removeImage');
  expect(requests).toEqual([]);
  await page.evaluate(async () => {
    const { editors: { a }, Image } = window.harness;
    await Promise.all([Image.uploadPending(a), Image.uploadPending(a)]);
    await Image.uploadPending(a);
  });
  expect(requests).toHaveLength(1);
  expect(requests[0].match(/filename="[^"]+"/g)).toEqual(['filename="first"', 'filename="test"']);
  expect(await getHTML(page)).toBe(
    `<p>가<img src="${url}?first" alt="첫 사진" width="32"><img src="${url}" alt="기존">나<img src="${url}?second" alt=""></p>`);
  await expect(local).toHaveCount(0);
});

for (const mode of ['automatic', 'manual']) {
  for (const failure of ['a missing result', 'a network error']) {
    test(`${mode}: ${failure} keeps all previews local until one retry succeeds`, async ({ page }) => {
      if (mode === 'manual') await configureUploads(page, { autoUpload: false });
      await sendFiles(page);
      expect(await page.evaluate(async ({ failure, url }) => {
        const { editors: { a }, Image } = window.harness;
        const submit = Image.uploadPending(a);
        if (failure === 'a missing result') window.pending[0].resolve([url]);
        else window.pending[0].reject(new Error('offline'));
        return submit.then(() => 'saved', () => 'retry');
      }, { failure, url })).toBe('retry');
      await expect(page.locator('.editor-a img[src^="blob:"]')).toHaveCount(3);
      expect(await page.evaluate(() => window.errors)).toEqual(['one', 'two', 'three']);
      const calls = await page.evaluate(async src => {
        const { editors: { a }, Image } = window.harness;
        const retry = Image.uploadPending(a);
        window.pending[1].resolve([src, src, src]);
        await retry;
        return window.pending.map(request => request.names);
      }, url);
      expect(calls).toEqual([['one', 'two', 'three'], ['one', 'two', 'three']]);
      await expect(page.locator('.editor-a img[src^="blob:"]')).toHaveCount(0);
    });
  }

  test(`${mode}: deleting one photo cancels a shared request and a retry skips the deleted file`, async ({ page }) => {
    if (mode === 'manual') await configureUploads(page, { autoUpload: false });
    await sendFiles(page);
    await page.locator('.editor-a img').nth(1).click();
    const result = await page.evaluate(async src => {
      const { editors: { a }, Image } = window.harness;
      const submit = Image.uploadPending(a);
      a.execute('removeImage');
      const status = await submit.then(() => 'saved', error => error.name);
      window.pending[0].resolve([src, src, src]);
      return [status, window.pending[0].signal.aborted];
    }, url);
    expect(result).toEqual(['AbortError', true]);
    await expect(page.locator('.editor-a img[src^="blob:"]')).toHaveCount(2);
    const remaining = await page.evaluate(async src => {
      const { editors: { a }, Image } = window.harness;
      const retry = Image.uploadPending(a);
      window.pending[1].resolve([src, src]);
      await retry;
      return window.pending[1].names;
    }, url);
    expect(remaining).toEqual(['one', 'three']);
    expect(await getHTML(page)).toBe(`<p>가${image}${image}나다</p>`);
  });
}

test('saving immediately after deletion retries the remaining photos in the same turn', async ({ page }) => {
  await sendFiles(page);
  await page.locator('.editor-a img').nth(1).click();
  const requests = await page.evaluate(async src => {
    const { editors: { a }, Image } = window.harness;
    a.execute('removeImage');
    const save = Image.uploadPending(a);
    window.pending[1]?.resolve([src, src]);
    await save;
    return window.pending.map(request => request.names);
  }, url);
  expect(requests).toEqual([['one', 'two', 'three'], ['one', 'three']]);
  expect(await getHTML(page)).toBe(`<p>가${image}${image}나다</p>`);
});

test('deleting a photo in one insertion leaves a separate immediate request active', async ({ page }) => {
  await sendFiles(page);
  await caret(page, '다');
  await startUpload(page);
  await page.locator('.editor-a img').nth(1).click();
  await execute(page, 'removeImage');
  expect(await page.evaluate(() => window.pending.map(({ names, signal }) => [names, signal.aborted])))
    .toEqual([[['one', 'two', 'three'], true], [['test'], false]]);
  await page.evaluate(async src => {
    const { editors: { a }, Image } = window.harness;
    const done = Image.uploadPending(a);
    window.pending[1].resolve([src + '?test']);
    window.pending[2].resolve([src + '?1', src + '?3']);
    await done;
  }, url);
  expect(await page.evaluate(() => window.pending.map(request => request.names)))
    .toEqual([['one', 'two', 'three'], ['test'], ['one', 'three']]);
  expect(await getHTML(page)).toBe(
    `<p>가<img src="${url}?1" alt=""><img src="${url}?3" alt="">나다<img src="${url}?test" alt=""></p>`);
});

test('submit waits for an immediate upload and preserves changes made before it finishes', async ({ page }) => {
  await startUpload(page);
  await page.locator('.editor-a img').click();
  await execute(page, 'updateImage', { width: 75, height: null, alt: '내용' });
  await page.evaluate(async src => {
    const { editors: { a }, Image } = window.harness;
    const done = Image.uploadPending(a);
    if (window.pending.length !== 1) throw new Error('Duplicate upload');
    window.pending[0].resolve([src]);
    await done;
  }, url);
  expect(await getHTML(page)).toBe(`<p>가<img src="${url}" alt="내용" width="75">나다</p>`);
});

test('uploading works with the original AbortSignal API', async ({ page }) => {
  const saved = await page.evaluate(async src => {
    const { editors: { a }, Image } = window.harness;
    const prototype = AbortSignal.prototype;
    const descriptor = Object.getOwnPropertyDescriptor(prototype, 'throwIfAborted');
    Reflect.deleteProperty(prototype, 'throwIfAborted');
    try {
      a.setOptions({ extensions: [Image.configure({ upload: async () => [src] })] });
      a.execute('uploadImage', new File([window.photo], 'test', { type: 'image/png' }));
      await Image.uploadPending(a);
      return a.getHTML();
    } finally {
      if (descriptor) Object.defineProperty(prototype, 'throwIfAborted', descriptor);
    }
  }, url);
  expect(saved).toBe(`<p>가${image}나다</p>`);
});
