import { expect, type Page } from '@playwright/test';
import { caret, execute, freezeTypingClock, getHTML, getJSON, html, paste, redo, select, undo } from '../../../harness/helpers';
import { test, sendFiles, configureUploads, startUpload, finishUpload, url, image } from './fixtures';

async function pastePhoto(page: Page, html = '', itemsOnly = false, names = ['screenshot.png']) {
  await page.evaluate(({ html, itemsOnly, names }) => {
    const transfer = new DataTransfer();
    for (const name of names) transfer.items.add(new File([window.photo], name, { type: 'image/png' }));
    if (html) transfer.setData('text/html', html);
    if (itemsOnly) Object.defineProperty(transfer, 'files', { value: [] });
    const event = new ClipboardEvent('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'clipboardData', { value: transfer });
    window.harness.editors.a.el!.dispatchEvent(event);
  }, { html, itemsOnly, names });
}

test('an image available only through clipboard items is inserted at the caret', async ({ page }) => {
  await pastePhoto(page, '', true);
  const photo = page.locator('.editor-a img');
  await expect(photo).toHaveCount(1);
  await photo.evaluate(node => (node as HTMLImageElement).decode());
  await page.evaluate(src => window.pending[0].resolve([src]), url);
  expect(await getHTML(page)).toBe(`<p>가${image}나다</p>`);
});

test('a clipboard image and its HTML keep surrounding formatted text and use one upload', async ({ page }) => {
  const requests: string[] = [];
  await page.route('https://untrusted.example.test/**', route => {
    requests.push(route.request().url());
    return route.abort();
  });
  await pastePhoto(page, '<p><b>앞</b><img src="https://untrusted.example.test/raw" alt="사진" width="52" onerror="alert(1)">뒤</p>');
  expect(await getHTML(page)).toBe('<p>가<strong>앞</strong>뒤나다</p>');
  const photo = page.locator('.editor-a img');
  await expect(photo).toHaveCount(1);
  await expect(photo).toHaveAttribute('src', /^blob:/);
  await expect(photo).not.toHaveAttribute('onerror');
  await page.evaluate(src => window.pending[0].resolve([src]), url);
  expect(await getHTML(page)).toBe(`<p>가<strong>앞</strong><img src="${url}" alt="사진" width="52">뒤나다</p>`);
  expect(requests).toEqual([]);
  await undo(page);
  expect(await getHTML(page)).toBe('<p>가나다</p>');
});

test('only actual images in pasted HTML are paired with clipboard files', async ({ page }) => {
  await pastePhoto(page, '<p>앞<!-- <img src="cid:comment"> --><img src="cid:photo">뒤</p>');
  await finishUpload(page);
  expect(await getHTML(page)).toBe(`<p>가앞${image}뒤나다</p>`);
  await pastePhoto(page, '<p>앞<!-- <img src="cid:comment"> -->뒤</p>');
  expect(await page.evaluate(() => window.pending.length)).toBe(2);
  await expect(page.locator('.editor-a img')).toHaveCount(2);
});

test('mixed clipboard data never uploads images clipped by the grapheme limit', async ({ page }) => {
  await page.evaluate(() => window.harness.editors.a.setOptions({ maxLength: 4 }));
  await pastePhoto(page, '<p>👨‍👩‍👧‍👦글<img src="cid:photo"></p>');
  expect(await getHTML(page)).toBe('<p>가👨‍👩‍👧‍👦나다</p>');
  expect(await page.evaluate(() => window.pending.map(request => request.names))).toEqual([]);
  await expect(page.locator('.editor-a img')).toHaveCount(0);
});

test('splitting a grapheme beyond maxLength rejects the preview before calling upload', async ({ page }) => {
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setOptions({ maxLength: 1 });
    a.setHTML('<p>🇰🇷</p>', { history: false });
    getSelection()!.collapse(a.el!.firstChild!.firstChild, 2);
    a.change(() => {
      a.execute('uploadImage', new File([window.photo], 'flag.png', { type: 'image/png' }));
      // An extension change notifies subscribers before the edit is accepted.
      a.setOptions({ extensions: [...a.extensions, { name: 'extra' }] });
    });
  });
  expect(await getHTML(page)).toBe('<p>🇰🇷</p>');
  expect(await page.evaluate(() => window.pending.length)).toBe(0);
});

test('a mixed paste matches multiple files in order and submits only surviving images', async ({ page }) => {
  await page.evaluate(src => {
    const { editors: { a }, Image } = window.harness;
    window.batches = [];
    a.setOptions({ extensions: [Image.configure({
      autoUpload: false,
      async upload(files) {
        window.batches.push(files.map(file => file.name));
        return files.map(file => src + '?' + file.name);
      },
    })], maxLength: 4 });
  }, url);
  await pastePhoto(page, '<img src="cid:a" alt="A">한<img src="cid:b" alt="B">글<img src="cid:c" alt="C">',
    false, ['one', 'two', 'three']);
  const images = page.locator('.editor-a img');
  expect(await images.evaluateAll(nodes => nodes.map(node => node.getAttribute('alt')))).toEqual(['A', 'B']);
  expect(await page.evaluate(() => window.batches)).toEqual([]);
  await page.evaluate(() => window.harness.Image.uploadPending(window.harness.editors.a));
  expect(await page.evaluate(() => window.batches)).toEqual([['one', 'two']]);
  expect(await getHTML(page)).toBe(`<p>가<img src="${url}?one" alt="A">한<img src="${url}?two" alt="B">나다</p>`);
});

test('a copied preview does not consume the next picture’s file or upload twice', async ({ page }) => {
  await startUpload(page);
  const local = await page.locator('.editor-a img').evaluate(node => node.outerHTML);
  await caret(page, '다');
  await pastePhoto(page, `${local}한<img src="cid:new" alt="추가">`, false, ['duplicate', 'new']);
  expect(await page.evaluate(() => window.pending.map(request => request.names))).toEqual([['test'], ['new']]);
  await page.evaluate(src => {
    window.pending[1].resolve([src + '?new']);
    window.pending[0].resolve([src]);
  }, url);
  expect(await getHTML(page)).toBe(`<p>가${image}나다${image}한<img src="${url}?new" alt="추가"></p>`);
});

test('clipboard HTML respects allowSource while actual file bytes stay local', async ({ page }) => {
  await page.evaluate(() => {
    const { editors: { a }, Image } = window.harness;
    a.setOptions({ extensions: [Image.configure({ allowSource: source => source.hostname === 'media.example.test' })] });
  });
  await select(page, '나');
  await paste(page, { html: '<img src="file:///tmp/private.png"><img src="https://blocked.example.test/file">' });
  expect(await getHTML(page)).toBe('<p>가나다</p>');
  await paste(page, { html: image });
  expect(await getHTML(page)).toBe(`<p>가${image}다</p>`);
  await caret(page, '다');
  await pastePhoto(page, '<img src="https://blocked.example.test/file" alt="사진">', true);
  const local = page.locator('.editor-a img[alt="사진"]');
  await expect(local).toHaveAttribute('src', /^blob:/);
  expect(await getHTML(page)).toBe(`<p>가${image}다</p>`);
  expect(await page.evaluate(() => window.pending.map(request => request.names))).toEqual([]);
});

for (const kind of ['paste', 'drop'] as const) {
  test(`Image alone previews files from ${kind} locally in one undo step`, async ({ page }) => {
    await page.evaluate(() => {
      const { editors: { a }, Image } = window.harness;
      a.setOptions({ extensions: [Image] });
    });
    await sendFiles(page, kind);
    const photos = page.locator('.editor-a img[src^="blob:"]');
    expect(await photos.count()).toBe(3);
    await photos.first().evaluate(node => (node as HTMLImageElement).decode());
    expect(await photos.first().evaluate(node => node.previousSibling?.textContent ?? '')).toBe(kind === 'paste' ? '가' : '');
    expect(await getHTML(page)).toBe('<p>가나다</p>');
    const content = (await getJSON(page)).content[0].content!;
    expect(content.every(node => node.type === 'text')).toBe(true);
    expect(content.map(node => node.text).join('')).toBe('가나다');
    expect(await page.evaluate(() => window.pending.map(request => request.names))).toEqual([]);
    await undo(page);
    await expect(photos).toHaveCount(0);
    expect(await getHTML(page)).toBe('<p>가나다</p>');
  });

  test(`${kind} inserts successful files in order as a single edit at the original location`, async ({ page }) => {
    await sendFiles(page, kind);
    await expect(page.locator('.editor-a img[src^="blob:"]')).toHaveCount(3);
    expect(await getHTML(page)).toBe('<p>가나다</p>');
    await caret(page, '다');
    await freezeTypingClock(page);
    await page.keyboard.insertText('라');
    await page.evaluate(src => {
      window.pending[0].resolve([src + '?1', 'invalid', src + '?3']);
    }, url);
    const images = `<img src="${url}?1" alt=""><img src="${url}?3" alt="">`;
    expect(await getHTML(page)).toBe(kind === 'paste' ? `<p>가${images}나다라</p>` : `<p>${images}가나다라</p>`);
    expect(await page.evaluate(() => [window.pending.map(request => request.names), window.errors])).toEqual([[['one', 'two', 'three']], ['two']]);
    await page.keyboard.insertText('마');
    expect(await getHTML(page)).toContain('나다라마');
    // The paste precedes typing, and finishing the upload adds no undo step.
    await undo(page);
    expect(await getHTML(page)).toBe(kind === 'paste' ? `<p>가${images}나다</p>` : `<p>${images}가나다</p>`);
    await undo(page);
    expect(await getHTML(page)).toBe('<p>가나다</p>');
    await expect(page.locator('.editor-a img')).toHaveCount(0);
  });
}

test('copying a local image keeps separate edits and uploads the file only once', async ({ page }) => {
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
  }, url);
  await startUpload(page);
  const photos = page.locator('.editor-a img');
  await photos.click();
  await execute(page, 'updateImage', { width: 62, alt: '원본' });
  await page.keyboard.press('ControlOrMeta+c');
  await caret(page, '다');
  await page.keyboard.press('ControlOrMeta+v');
  await expect(photos).toHaveCount(2);
  await expect(photos.last()).toHaveAttribute('width', '62');
  await expect(photos.last()).toHaveAttribute('alt', '원본');
  await photos.last().evaluate(node => (node as HTMLImageElement).decode());
  await undo(page);
  await expect(photos).toHaveCount(1);
  await redo(page);
  await photos.last().click();
  await execute(page, 'updateImage', { width: 34, alt: '복사본' });
  expect(await getHTML(page)).toBe('<p>가나다</p>');
  await page.evaluate(() => window.harness.Image.uploadPending(window.harness.editors.a));
  expect(await page.evaluate(() => window.batches)).toEqual([['test']]);
  const saved = `<p>가<img src="${url}" alt="원본" width="62">나다<img src="${url}" alt="복사본" width="34"></p>`;
  expect(await getHTML(page)).toBe(saved);
  await photos.first().click();
  await execute(page, 'removeImage');
  await expect(photos).toHaveCount(1);
  await undo(page);
  expect(await getHTML(page)).toBe(saved);
});

test('clipboard HTML without a blob URL restores only a copied preview in its own editor', async ({ page }) => {
  await startUpload(page);
  const photos = page.locator('.editor-a img');
  const { stripped, id } = await photos.evaluate(node => {
    const copy = node.cloneNode() as HTMLImageElement;
    copy.removeAttribute('src');
    return { stripped: copy.outerHTML, id: copy.getAttribute('data-yurich-file') };
  });
  await select(page, '나');
  await page.keyboard.press('ControlOrMeta+c');
  await caret(page, '다');
  await paste(page, { html: stripped });
  await expect(photos).toHaveCount(1);
  await photos.click();
  await page.keyboard.press('ControlOrMeta+c');
  await caret(page, '다');
  await paste(page, { html: `<img data-yurich-file="${id}">` });
  await paste(page, { html: stripped.replace('<img', '<img src="blob:fake"') });
  await expect(photos).toHaveCount(1);
  await page.evaluate(() => {
    const { editors: { b }, Image } = window.harness;
    b.setOptions({ extensions: [Image] });
    b.setHTML('<p>다른 글</p>');
  });
  await caret(page, '글', 'end', 'b');
  await paste(page, { html: stripped }, 'b');
  await expect(page.locator('.editor-b img')).toHaveCount(0);
  await caret(page, '다');
  await paste(page, { html: `<strong>앞${stripped}뒤</strong>` });
  await expect(photos).toHaveCount(2);
  expect(await page.evaluate(() => window.pending.length)).toBe(1);
  await finishUpload(page);
  expect(await getHTML(page)).toBe(`<p>가${image}나다<strong>앞${image}뒤</strong></p>`);
  expect(await html(page)).not.toContain('data-yurich-');
});

test('a native copy of text and a local preview retains both without starting another upload', async ({ page }) => {
  await startUpload(page);
  await select(page, '가', '나');
  await page.keyboard.press('ControlOrMeta+c');
  await caret(page, '다');
  await page.keyboard.press('ControlOrMeta+v');
  await expect(page.locator('.editor-a img')).toHaveCount(2);
  expect(await page.evaluate(() => window.pending.length)).toBe(1);
  await finishUpload(page);
  expect(await getHTML(page)).toBe(`<p>가${image}나다가${image}나</p>`);
});

test('pasting a preview with text shares the pending request even if the original is deleted', async ({ page }) => {
  await startUpload(page);
  const photos = page.locator('.editor-a img');
  const local = await photos.evaluate(node => node.outerHTML);
  await caret(page, '다');
  await paste(page, { html: `<strong>앞${local}뒤</strong>` });
  await expect(photos).toHaveCount(2);
  await photos.first().click();
  await execute(page, 'removeImage');
  expect(await page.evaluate(() => window.pending[0].signal.aborted)).toBe(false);
  await finishUpload(page);
  expect(await getHTML(page)).toBe(`<p>가나다<strong>앞${image}뒤</strong></p>`);
  await caret(page, '뒤');
  await paste(page, { html: local });
  await expect(photos).toHaveCount(2);
  await expect(photos.last()).toHaveAttribute('src', url);
});

test('only the originating editor can paste a matching preview, even after a cut', async ({ page }) => {
  await configureUploads(page, { autoUpload: false });
  await startUpload(page);
  const photo = page.locator('.editor-a img');
  const local = await photo.evaluate(node => node.outerHTML);
  await page.evaluate(() => {
    const { a, b } = window.harness.editors;
    b.setOptions({ extensions: a.extensions });
    b.setHTML('<p>다른 글</p>');
  });
  await caret(page, '글', 'end', 'b');
  await paste(page, { html: local }, 'b');
  expect(await getHTML(page, 'b')).toBe('<p>다른 글</p>');
  await select(page, '나');
  await paste(page, { html: local.replace(/blob:[^"]+/, 'blob:fake') });
  expect(await getHTML(page)).toBe('<p>가나다</p>');
  await photo.click();
  await page.keyboard.press('ControlOrMeta+x');
  await expect(photo).toHaveCount(0);
  await caret(page, '다');
  await page.keyboard.press('ControlOrMeta+v');
  await expect(photo).toHaveCount(1);
  await undo(page);
  await expect(photo).toHaveCount(0);
  await page.keyboard.press('ControlOrMeta+v');
  await expect(photo).toHaveCount(1);
  await photo.evaluate(node => (node as HTMLImageElement).decode());
});
