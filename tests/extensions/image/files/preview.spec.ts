import { expect } from '@playwright/test';
import { caret, execute, getHTML, getJSON, html, openHarness, redo, undo } from '../../../harness/helpers';
import { test, sendFiles, configureUploads, startUpload, finishUpload, url, image } from './fixtures';

test('a decoded local preview keeps its edits and never exposes the object URL in saved content', async ({ page }) => {
  await startUpload(page);
  const preview = page.locator('.editor-a img');
  await preview.evaluate(node => (node as HTMLImageElement).decode());
  await expect(preview).toHaveAttribute('src', /^blob:/);
  const local = await preview.getAttribute('src');
  expect(await preview.evaluate(node => (node as HTMLImageElement).naturalWidth)).toBe(40);
  await preview.click();
  await execute(page, 'updateImage', { width: 83, alt: '편집한 사진' });
  expect(await getHTML(page)).toBe('<p>가나다</p>');
  expect(JSON.stringify(await getJSON(page))).not.toContain('blob:');
  expect(await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setOptions({ sanitize: false });
    return a.getHTML();
  })).toBe('<p>가나다</p>');
  await finishUpload(page);
  await expect(preview).toHaveAttribute('src', url);
  await expect(preview).toHaveAttribute('width', '83');
  await expect(preview).toHaveAttribute('alt', '편집한 사진');
  expect(await page.evaluate(async src => fetch(src!).then(() => true, () => false), local)).toBe(false);
  await undo(page);
  await expect(preview).toHaveAttribute('src', url);
  await expect(preview).not.toHaveAttribute('width');
  await redo(page);
  await expect(preview).toHaveAttribute('width', '83');
});

test('raw HTML hides previews while image options change during composition', async ({ page }) => {
  await configureUploads(page, { autoUpload: false });
  await startUpload(page);
  const values = await page.evaluate(() => {
    const { editors: { a }, Image } = window.harness;
    a.setOptions({ sanitize: false });
    const root = a.el!;
    root.dispatchEvent(new CompositionEvent('compositionstart'));
    a.setOptions({ extensions: [Image.configure({ resize: false })] });
    const during = a.getHTML();
    root.dispatchEvent(new CompositionEvent('compositionend'));
    return [during, a.getHTML()];
  });
  expect(values).toEqual(['<p>가나다</p>', '<p>가나다</p>']);
  await expect(page.locator('.editor-a img')).toHaveAttribute('src', /^blob:/);
});

test('a save started inside the upload callback waits for the same request', async ({ page }) => {
  const calls = await page.evaluate(async src => {
    const { editors: { a }, Image } = window.harness;
    let save: Promise<void> | undefined;
    let calls = 0;
    a.setOptions({ extensions: [Image.configure({
      autoUpload: false,
      async upload() {
        if (++calls === 1) save = Image.uploadPending(a);
        return [src];
      },
    })] });
    a.execute('uploadImage', new File([window.photo], 'test.png', { type: 'image/png' }));
    await Image.uploadPending(a);
    await save;
    return calls;
  }, url);
  expect(calls).toBe(1);
  expect(await getHTML(page)).toBe(`<p>가${image}나다</p>`);
});

test('submit uploads only the remaining local images and preserves edits to an existing document', async ({ page }) => {
  await configureUploads(page, { autoUpload: false });
  await page.evaluate(src => window.harness.editors.a.setHTML(
    `<p><img src="${src}?old" alt="기존" width="20">가<img src="${src}?delete" alt="삭제">나</p>`,
    { history: false }), url);
  const photos = page.locator('.editor-a img');
  await photos.first().click();
  await execute(page, 'updateImage', { alt: '유지', width: 40 });
  await photos.last().click();
  await execute(page, 'removeImage');
  await caret(page, '가');
  await sendFiles(page);
  await expect(photos).toHaveCount(4);
  await photos.nth(2).click();
  await execute(page, 'removeImage');
  await photos.last().click();
  await execute(page, 'updateImage', { width: 60, alt: '세 번째' });
  expect(await page.evaluate(() => window.pending.length)).toBe(0);
  const calls = await page.evaluate(async src => {
    const { editors: { a }, Image } = window.harness;
    const first = Image.uploadPending(a);
    const second = Image.uploadPending(a);
    window.pending[0].resolve([src + '?1', src + '?3']);
    await Promise.all([first, second]);
    await Image.uploadPending(a);
    return window.pending.map(request => request.names);
  }, url);
  expect(calls).toEqual([['one', 'three']]);
  const saved = `<p><img src="${url}?old" alt="유지" width="40">가<img src="${url}?1" alt=""><img src="${url}?3" alt="세 번째" width="60">나</p>`;
  expect(await getHTML(page)).toBe(saved);
  expect(await html(page)).toBe(saved);
  await undo(page);
  await expect(photos.last()).toHaveAttribute('src', url + '?3');
  await expect(photos.last()).not.toHaveAttribute('width');
  await redo(page);
  expect(await getHTML(page)).toBe(saved);
  await photos.first().click();
  await execute(page, 'removeImage');
  expect(await getHTML(page)).not.toContain('?old');
  await undo(page);
  expect(await getHTML(page)).toBe(saved);
});

test('undo restores a deleted preview, and a failed submit retries only missing files', async ({ page }) => {
  await configureUploads(page, { autoUpload: false });
  await sendFiles(page, 'drop');
  const local = page.locator('.editor-a img[src^="blob:"]');
  await local.nth(1).click();
  await execute(page, 'removeImage');
  await expect(local).toHaveCount(2);
  await undo(page);
  await expect(local).toHaveCount(3);
  expect(await page.evaluate(async src => {
    const { editors: { a }, Image } = window.harness;
    const done = Image.uploadPending(a);
    window.pending[0].resolve([src + '?1', 'invalid', src + '?3']);
    return done.then(() => 'saved', () => 'retry');
  }, url)).toBe('retry');
  await expect(local).toHaveCount(1);
  expect(await page.evaluate(async src => {
    const { editors: { a }, Image } = window.harness;
    const done = Image.uploadPending(a);
    window.pending[1].resolve([src + '?2']);
    await done;
    return [window.pending.map(request => request.names), window.errors];
  }, url)).toEqual([[['one', 'two', 'three'], ['two']], ['two']]);
  expect(await page.locator('.editor-a img').evaluateAll(nodes => nodes.map(n => n.getAttribute('src'))))
    .toEqual([url + '?1', url + '?2', url + '?3']);
});

test('an existing image can be replaced by a local file, undone and redone without reuploading', async ({ page }) => {
  await configureUploads(page, { autoUpload: false });
  await page.evaluate(source => window.harness.editors.a.setHTML(source, { history: false }), `<p>가${image}나</p>`);
  const target = page.locator('.editor-a img');
  await target.click();
  await startUpload(page);
  await expect(target).toHaveAttribute('src', /^blob:/);
  await page.evaluate(async src => {
    const { editors: { a }, Image } = window.harness;
    const done = Image.uploadPending(a);
    window.pending[0].resolve([src + '?replacement']);
    await done;
  }, url);
  await expect(target).toHaveAttribute('src', url + '?replacement');
  await undo(page);
  expect(await getHTML(page)).toBe(`<p>가${image}나</p>`);
  await redo(page);
  await expect(target).toHaveAttribute('src', url + '?replacement');
});

test('clearing a preview description and size overrides server defaults through undo and redo', async ({ page }) => {
  await page.evaluate(src => {
    const { editors: { a }, Image } = window.harness;
    a.setOptions({ extensions: [Image.configure({
      autoUpload: false,
      upload: async () => [{ src, width: 96, height: 48, alt: '기본 설명' }],
    })] });
  }, url);
  await startUpload(page);
  await page.locator('.editor-a img').click();
  await execute(page, 'updateImage', { width: 42, alt: '사진' });
  await execute(page, 'updateImage', { width: null, height: null, alt: '' });
  await page.evaluate(() => window.harness.Image.uploadPending(window.harness.editors.a));
  expect(await html(page)).toBe(`<p>가${image}나다</p>`);
  await undo(page);
  expect(await getHTML(page)).toBe(`<p>가<img src="${url}" alt="사진" width="42">나다</p>`);
  await redo(page);
  expect(await getHTML(page)).toBe(`<p>가${image}나다</p>`);
});

test('pending files stay private during imports and exports, including raw HTML and Markdown', async ({ page }) => {
  await openHarness(page, '/tests/harness/?markdown');
  await configureUploads(page, { autoUpload: false });
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setHTML('<p>한👨‍👩‍👧‍👦</p><p>글</p>', { history: false });
    a.setOptions({ maxLength: 4 });
  });
  await caret(page, '한');
  await page.evaluate(() => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="30" height="20"/>';
    window.harness.editors.a.execute('uploadImage', new File([svg], 'test', { type: 'image/svg+xml' }));
  });
  const preview = page.locator('.editor-a img');
  await expect(preview).toHaveAttribute('src', /^blob:/);
  const state = await page.evaluate(() => {
    const { a, b } = window.harness.editors;
    const local = a.el!.querySelector('img')!.outerHTML;
    b.setOptions({ extensions: a.extensions });
    b.setHTML('<p>앞' + local + '뒤</p>');
    a.insertHTML(local);
    return [a.getCharacterCount(), a.getHTML(), JSON.stringify(a.getJSON()).includes('blob:'),
      'getMarkdown' in a && typeof a.getMarkdown === 'function' && a.getMarkdown(), b.getHTML()];
  });
  expect(state[0]).toBe(4);
  expect(state[1]).toBe('<p>한👨‍👩‍👧‍👦</p><p>글</p>');
  expect(state[2]).toBe(false);
  expect(state[3]).not.toContain('blob:');
  expect(state[4]).toBe('<p>앞뒤</p>');
  await expect(preview).toHaveCount(1);
});
