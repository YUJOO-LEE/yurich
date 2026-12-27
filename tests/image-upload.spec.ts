import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import type { ImageOptions } from '../src/image';
import { caret, execute, freezeTypingClock, getHTML, getJSON, html, openHarness, paste, select } from './helpers';

const url = 'https://media.example.test/cover.png';
const image = `<img src="${url}" alt="">`;

declare global {
  interface Window {
    errors: string[];
    batches: string[][];
    pending: { names: string[]; resolve: (urls: string[]) => void; reject: (error: Error) => void; signal: AbortSignal }[];
    allowImage: boolean;
    photo: Blob;
  }
}

test.beforeEach(async ({ page }) => {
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
});

async function configureUploads(page: Page, options: Pick<ImageOptions, 'autoUpload'> = {}) {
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

async function startUpload(page: Page) {
  await page.evaluate(() => window.harness.editors.a.execute('uploadImage', new File([window.photo], 'test', { type: 'image/png' })));
}

async function startEmptyUpload(page: Page) {
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setHTML('');
    a.focus();
    getSelection()!.collapse(a.el, 0);
  });
  await startUpload(page);
}

async function finishUpload(page: Page) {
  await page.evaluate(src => window.pending[0].resolve([src]), url);
}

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
  await page.evaluate(() => window.harness.editors.a.history.undo());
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
  await page.evaluate(() => window.harness.editors.a.history.undo());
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

async function sendFiles(page: Page, type: 'paste' | 'drop' = 'paste') {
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
  await page.evaluate(() => window.harness.editors.a.history.undo());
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
    await page.evaluate(() => window.harness.editors.a.history.undo());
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
    await page.evaluate(() => window.harness.editors.a.history.undo());
    expect(await getHTML(page)).toBe(kind === 'paste' ? `<p>가${images}나다</p>` : `<p>${images}가나다</p>`);
    await page.evaluate(() => window.harness.editors.a.history.undo());
    expect(await getHTML(page)).toBe('<p>가나다</p>');
    await expect(page.locator('.editor-a img')).toHaveCount(0);
  });
}

test('read-only and IME block uploads, and replacing the document cancels pending files', async ({ page }) => {
  let opened = false;
  page.on('filechooser', () => { opened = true; });
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setEditable(false);
    a.execute('pickImage');
  });
  await sendFiles(page);
  await sendFiles(page, 'drop');
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setEditable(true);
    a.el!.dispatchEvent(new CompositionEvent('compositionstart'));
    a.execute('pickImage');
  });
  await sendFiles(page);
  await sendFiles(page, 'drop');
  expect(opened).toBe(false);
  await expect(page.locator('.editor-a img')).toHaveCount(0);
  expect(await page.evaluate(() => window.pending.map(request => request.names))).toEqual([]);
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.el!.dispatchEvent(new CompositionEvent('compositionend'));
    a.execute('uploadImage', new File(['x'], 'test', { type: 'image/jpeg' }));
    a.setHTML('<p>다른 문서</p>');
  });
  expect(await page.evaluate(src => {
    window.pending[0].resolve([src]);
    return window.pending[0].signal.aborted;
  }, url)).toBe(true);
  expect(await getHTML(page)).toBe('<p>다른 문서</p>');
});

test('a pending image waits for compositionend, then inserts once', async ({ page }) => {
  await page.evaluate(src => {
    const { a } = window.harness.editors;
    a.execute('uploadImage', new File(['x'], 'test', { type: 'image/png' }));
    a.el!.dispatchEvent(new CompositionEvent('compositionstart'));
    window.pending[0].resolve([src]);
  }, url);
  expect(await getHTML(page)).toBe('<p>가나다</p>');
  await page.evaluate(() => window.harness.editors.a.el!.dispatchEvent(new CompositionEvent('compositionend')));
  expect(await getHTML(page)).toBe(`<p>가<img src="${url}" alt="">나다</p>`);
});

test('invalid upload results and newly restricted origins cannot bypass the policy', async ({ page }) => {
  await sendFiles(page);
  await page.evaluate(src => {
    const { editors: { a }, Image } = window.harness;
    a.setOptions({ extensions: [Image.configure({ allowSource: () => false })] });
    window.pending[0].resolve([src, 'data:image/png;base64,invalid', 'javascript:void(0)']);
  }, url);
  expect(await getHTML(page)).toBe('<p>가나다</p>');
  expect(await page.evaluate(() => window.errors.sort())).toEqual(['one', 'three', 'two']);
});

test('switching to read-only or unmounting aborts pending uploads', async ({ page }) => {
  expect(await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.execute('uploadImage', new File(['x'], 'first', { type: 'image/png' }));
    a.setEditable(false);
    a.setEditable(true);
    a.execute('uploadImage', new File(['x'], 'second', { type: 'image/png' }));
    a.unmount();
    return window.pending.map(request => request.signal.aborted);
  })).toEqual([true, true]);
});

for (const action of ['clearContent', 'setHTML'] as const) {
  test(`${action} cancels uploads even when both documents are empty`, async ({ page }) => {
    await startEmptyUpload(page);
    await page.evaluate(method => {
      const { a } = window.harness.editors;
      if (method === 'clearContent') a.clearContent();
      else a.setHTML('', { history: false });
    }, action);
    await finishUpload(page);
    expect(await page.evaluate(() => window.pending[0].signal.aborted)).toBe(true);
    expect(await getHTML(page)).toBe('');
  });
}

test('typing in an initially empty editor keeps the upload before the new text', async ({ page }) => {
  await startEmptyUpload(page);
  await page.keyboard.insertText('가');
  await finishUpload(page);
  await page.keyboard.insertText('나');
  expect(await getHTML(page)).toBe(`<p>${image}가나</p>`);
});

test('moving the caret during a cross-paragraph replacement still joins the surviving text', async ({ page }) => {
  await page.evaluate(() => window.harness.editors.a.setHTML('<p>가나</p><p>다라</p>'));
  await select(page, '나', '다');
  await startUpload(page);
  await caret(page, '라');
  await finishUpload(page);
  await page.keyboard.insertText('마');
  expect(await getHTML(page)).toBe(`<p>가${image}라마</p>`);
});

test('deleting the selected image cancels its pending replacement', async ({ page }) => {
  await page.evaluate(source => window.harness.editors.a.setHTML(source), `<p>가${image}나</p>`);
  await page.locator('.editor-a img').click();
  await startUpload(page);
  await execute(page, 'removeImage');
  await finishUpload(page);
  expect(await getHTML(page)).toBe('<p>가나</p>');
});

test('a late response cannot overwrite a new image replacing the preview', async ({ page }) => {
  await select(page, '가나다');
  await startUpload(page);
  await page.locator('.editor-a img').click();
  await execute(page, 'insertImage', { src: url + '?new' });
  await finishUpload(page);
  expect(await getHTML(page)).toBe(`<p><img src="${url}?new" alt=""></p>`);
  expect(await page.evaluate(() => window.pending[0].signal.aborted)).toBe(true);
});

test('a request finishing during composition rechecks the source policy before inserting', async ({ page }) => {
  await sendFiles(page);
  await page.evaluate(src => {
    window.harness.editors.a.el!.dispatchEvent(new CompositionEvent('compositionstart'));
    window.pending[0].resolve([src, src, src]);
  }, url);
  await page.evaluate(() => {
    window.allowImage = false;
    window.harness.editors.a.el!.dispatchEvent(new CompositionEvent('compositionend'));
  });
  expect(await getHTML(page)).toBe('<p>가나다</p>');
  await expect(page.locator('.editor-a img[src^="https:"]')).toHaveCount(0);
  expect(await page.evaluate(() => window.errors.sort())).toEqual(['one', 'three', 'two']);
});

test('a source check that loads another document cancels the original upload', async ({ page }) => {
  await startUpload(page);
  await caret(page, '다');
  await page.evaluate(() => {
    const { editors: { a }, Image } = window.harness;
    let switched = false;
    const image = Image.configure({
      allowSource() {
        if (!switched) {
          switched = true;
          a.setHTML('<p>다른 문서</p>', { history: false });
        }
        return true;
      },
    });
    a.setOptions({ extensions: [image] });
  });
  await finishUpload(page);
  expect(await html(page)).toBe('<p>다른 문서</p>');
});

test('changing the paragraph format during an upload keeps the original inline position', async ({ page }) => {
  await startUpload(page);
  await caret(page, '다');
  await execute(page, 'setHeading', 2);
  await finishUpload(page);
  await page.keyboard.insertText('라');
  expect(await getHTML(page)).toBe(`<h2>가${image}나다라</h2>`);
});

test('a paragraph split before the upload keeps it between the same characters', async ({ page }) => {
  await caret(page, '나');
  await startUpload(page);
  await caret(page, '가');
  await page.keyboard.press('Enter');
  await page.keyboard.insertText('글');
  await finishUpload(page);
  expect(await getHTML(page)).toBe(`<p>가</p><p>글나${image}다</p>`);
});

test('finishing an upload preserves focus on an external button', async ({ page }) => {
  await startUpload(page);
  await page.evaluate(() => document.body.appendChild(document.createElement('button')).focus());
  await finishUpload(page);
  expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('BUTTON');
  expect(await getHTML(page)).toBe(`<p>가${image}나다</p>`);
});

test('a custom block replacement preserves the new caret after the joined text', async ({ page }) => {
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setOptions({ extensions: [...a.extensions, { name: 'aside', blocks: [{ tag: 'aside', type: 'note' }] }] });
    a.setHTML('<aside>가나</aside><aside>다라</aside>');
  });
  await select(page, '나', '다');
  await startUpload(page);
  await page.evaluate(() => {
    const block = window.harness.editors.a.el!.lastChild!;
    getSelection()!.collapse(block, block.childNodes.length);
  });
  await finishUpload(page);
  await page.keyboard.insertText('마');
  expect(await getHTML(page)).toBe(`<aside>가${image}라마</aside>`);
});

test('clearing the document in an immediate upload cancels the whole request', async ({ page }) => {
  await page.evaluate(() => {
    const { editors: { a }, Image } = window.harness;
    window.batches = [];
    a.setOptions({ extensions: [Image.configure({
      upload: async files => {
        window.batches.push(files.map(file => file.name));
        a.clearContent();
        return files.map(() => 'https://media.example.test/cover.png');
      },
    })] });
  });
  await sendFiles(page);
  expect(await page.evaluate(() => window.batches)).toEqual([['one', 'two', 'three']]);
  expect(await getHTML(page)).toBe('');
});

test('formatting across a preview keeps both text runs and the image in place', async ({ page }) => {
  await page.evaluate(() => window.harness.editors.a.setHTML('<p>가나다라</p>'));
  await caret(page, '나');
  await startUpload(page);
  await select(page, '나', '다');
  await execute(page, 'toggleBold');
  await finishUpload(page);
  expect(await getHTML(page)).toBe(`<p>가<strong>나</strong>${image}<strong>다</strong>라</p>`);
});

test('joining paragraphs on upload completion keeps an external control focused', async ({ page }) => {
  await page.evaluate(() => window.harness.editors.a.setHTML('<p>가나</p><p>다라</p>'));
  await select(page, '나', '다');
  await startUpload(page);
  await caret(page, '라');
  await page.evaluate(() => document.body.appendChild(document.createElement('button')).focus());
  await finishUpload(page);
  expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('BUTTON');
  expect(await getHTML(page)).toBe(`<p>가${image}라</p>`);
});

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
  await page.evaluate(() => window.harness.editors.a.history.undo());
  await expect(preview).toHaveAttribute('src', url);
  await expect(preview).not.toHaveAttribute('width');
  await page.evaluate(() => window.harness.editors.a.history.redo());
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
  await page.evaluate(() => window.harness.editors.a.history.undo());
  await expect(photos.last()).toHaveAttribute('src', url + '?3');
  await expect(photos.last()).not.toHaveAttribute('width');
  await page.evaluate(() => window.harness.editors.a.history.redo());
  expect(await getHTML(page)).toBe(saved);
  await photos.first().click();
  await execute(page, 'removeImage');
  expect(await getHTML(page)).not.toContain('?old');
  await page.evaluate(() => window.harness.editors.a.history.undo());
  expect(await getHTML(page)).toBe(saved);
});

test('undo restores a deleted preview, and a failed submit retries only missing files', async ({ page }) => {
  await configureUploads(page, { autoUpload: false });
  await sendFiles(page, 'drop');
  const local = page.locator('.editor-a img[src^="blob:"]');
  await local.nth(1).click();
  await execute(page, 'removeImage');
  await expect(local).toHaveCount(2);
  await page.evaluate(() => window.harness.editors.a.history.undo());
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
  await page.evaluate(() => window.harness.editors.a.history.undo());
  expect(await getHTML(page)).toBe(`<p>가${image}나</p>`);
  await page.evaluate(() => window.harness.editors.a.history.redo());
  await expect(target).toHaveAttribute('src', url + '?replacement');
});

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
  await page.evaluate(() => window.harness.editors.a.history.undo());
  await expect(photos).toHaveCount(1);
  await page.evaluate(() => window.harness.editors.a.history.redo());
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
  await page.evaluate(() => window.harness.editors.a.history.undo());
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
  await page.evaluate(() => window.harness.editors.a.history.undo());
  await expect(photo).toHaveCount(0);
  await page.keyboard.press('ControlOrMeta+v');
  await expect(photo).toHaveCount(1);
  await photo.evaluate(node => (node as HTMLImageElement).decode());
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
  await page.evaluate(() => window.harness.editors.a.history.undo());
  expect(await getHTML(page)).toBe(`<p>가<img src="${url}" alt="사진" width="42">나다</p>`);
  await page.evaluate(() => window.harness.editors.a.history.redo());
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
