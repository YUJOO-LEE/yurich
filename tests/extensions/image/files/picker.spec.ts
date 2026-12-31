import { readFile } from 'node:fs/promises';
import { expect, type Page } from '@playwright/test';
import { caret, getHTML, select, undo } from '../../../harness/helpers';
import { test, configureUploads, startUpload, finishUpload, url, image } from './fixtures';

async function pickImage(page: Page) {
  await page.evaluate(() => {
    if (document.querySelector('#pick-image')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'pick-image';
    button.textContent = 'Pick image';
    button.onclick = () => window.harness.editors.a.execute('pickImage');
    document.body.prepend(button);
  });
  const chooser = page.waitForEvent('filechooser', { timeout: 5000 });
  await page.locator('#pick-image').click();
  return chooser;
}

test('cancelling pickImage preserves the selection and does not create an undo step', async ({ page }) => {
  await select(page, '나');
  const chooser = await pickImage(page);
  await caret(page, '다');
  await chooser.element().dispatchEvent('cancel');
  expect(await page.evaluate(() => {
    const { a } = window.harness.editors;
    return [a.getSelectedText(), a.history.canUndo(), window.pending.map(request => request.names)];
  })).toEqual(['나', false, []]);
});

test('pickImage waits for uploadPending in an empty editor with autoUpload disabled', async ({ page }) => {
  await page.evaluate(src => {
    const { editors: { a }, Image } = window.harness;
    window.batches = [];
    a.setOptions({ extensions: [Image.configure({
      autoUpload: false,
      async upload(files) {
        window.batches.push(files.map(file => file.name));
        return files.map(() => src);
      },
    })] });
    a.setHTML('', { history: false });
    a.el!.blur();
    getSelection()!.removeAllRanges();
  }, url);
  const chooser = await pickImage(page);
  await chooser.setFiles('demo/public/favicon.png');
  await expect(page.locator('.editor-a img')).toHaveCount(1);
  expect(await page.evaluate(() => window.batches)).toEqual([]);
  await page.evaluate(() => window.harness.Image.uploadPending(window.harness.editors.a));
  expect(await page.evaluate(() => window.batches)).toEqual([['favicon.png']]);
  expect(await getHTML(page)).toBe(`<p>${image}</p>`);
});

test('pickImage ignores late results after replacement, read-only mode or unmount', async ({ page }) => {
  for (const action of ['replace', 'lock', 'unmount'] as const) {
    const chooser = await pickImage(page);
    await page.evaluate(action => {
      const { a } = window.harness.editors;
      if (action === 'replace') a.setHTML('<p>새 문서</p>');
      if (action === 'lock') {
        a.setEditable(false);
        a.setEditable(true);
      }
      if (action === 'unmount') {
        const host = a.el!.parentElement!;
        a.unmount();
        a.mount(host);
      }
    }, action);
    await chooser.setFiles('demo/public/favicon.png');
    expect(await page.evaluate(() => window.pending.map(request => request.names))).toEqual([]);
    await expect(page.locator('.editor-a img')).toHaveCount(0);
    expect(await getHTML(page)).toBe('<p>새 문서</p>');
  }
});

test('a picker opened for local previews or manual uploads cannot start an automatic upload', async ({ page }) => {
  await page.evaluate(() => {
    const { editors: { a }, Image } = window.harness;
    a.setOptions({ extensions: [Image] });
  });
  for (const mode of ['local', 'manual']) {
    if (mode === 'manual') await configureUploads(page, { autoUpload: false });
    const chooser = await pickImage(page);
    await configureUploads(page, { autoUpload: true });
    await chooser.setFiles('demo/public/favicon.png');
    expect(await page.evaluate(() => window.pending.length)).toBe(0);
    await expect(page.locator('.editor-a img')).toHaveCount(0);
  }
});

test('finishing a previous upload keeps the open picker at its original caret', async ({ page }) => {
  await startUpload(page);
  await caret(page, '나');
  const chooser = await pickImage(page);
  await finishUpload(page);
  await caret(page, '다');
  await chooser.setFiles('demo/public/favicon.png');
  expect(await page.evaluate(() => window.pending.map(request => request.names))).toEqual([['test'], ['favicon.png']]);
  await page.evaluate(src => window.pending[1].resolve([src + '?second']), url);
  expect(await getHTML(page)).toBe(`<p>가${image}나<img src="${url}?second" alt="">다</p>`);
});

test('pickImage preserves a selection across the chooser and uploads the files in order', async ({ page }) => {
  await select(page, '나');
  const chooser = await pickImage(page);
  expect(chooser.isMultiple()).toBe(true);
  expect(await chooser.element().getAttribute('accept')).toBe('image/*');
  await caret(page, '다');
  const buffer = await readFile('demo/public/favicon.png');
  await chooser.setFiles(['first.png', 'second.png'].map(name => ({ name, mimeType: 'image/png', buffer })));
  await expect(page.locator('.editor-a img')).toHaveCount(2);
  expect(await page.evaluate(() => window.pending.map(request => request.names))).toEqual([['first.png', 'second.png']]);
  await page.evaluate(src => {
    window.pending[0].resolve([src + '?1', src + '?2']);
  }, url);
  expect(await getHTML(page)).toBe(`<p>가<img src="${url}?1" alt=""><img src="${url}?2" alt="">다</p>`);
  await undo(page);
  expect(await getHTML(page)).toBe('<p>가나다</p>');
});

test('pickImage works with Image alone and replaces an existing photo in one undo step', async ({ page }) => {
  await page.evaluate(value => {
    const { editors: { a }, Image } = window.harness;
    a.setOptions({ extensions: [Image] });
    a.setHTML('<p>가' + value + '나</p>', { history: false });
  }, image);
  const photo = page.locator('.editor-a img');
  await photo.click();
  const chooser = await pickImage(page);
  await chooser.setFiles('demo/public/favicon.png');
  await expect(photo).toHaveAttribute('src', /^blob:/);
  expect(await getHTML(page)).toBe('<p>가나</p>');
  expect(await page.evaluate(() => window.pending.map(request => request.names))).toEqual([]);
  await undo(page);
  expect(await getHTML(page)).toBe(`<p>가${image}나</p>`);
});

test('uploadImage accepts a native FileList and ignores unrelated files', async ({ page }) => {
  await page.evaluate(() => {
    const data = new DataTransfer();
    data.items.add(new File([window.photo], 'test', { type: 'image/png' }));
    data.items.add(new File(['text'], 'ignored', { type: 'text/plain' }));
    window.harness.editors.a.execute('uploadImage', data.files);
  });
  expect(await page.evaluate(() => window.pending.map(request => request.names))).toEqual([['test']]);
  await finishUpload(page);
  expect(await getHTML(page)).toBe(`<p>가${image}나다</p>`);
});
