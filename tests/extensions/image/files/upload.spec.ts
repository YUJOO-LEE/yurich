import { expect } from '@playwright/test';
import { caret, execute, getHTML, html, select } from '../../../harness/helpers';
import { test, sendFiles, startUpload, startEmptyUpload, finishUpload, url, image } from './fixtures';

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
