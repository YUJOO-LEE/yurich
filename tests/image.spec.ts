import { expect, test, type Page } from '@playwright/test';
import type { MarkdownEditorInstance } from '../src';
import { execute, getHTML, getJSON, openHarness, paste, select } from './helpers';

const url = 'https://media.example.test/cover.png';
const image = `<img src="${url}" alt="표지">`;

test.beforeEach(async ({ page }) => {
  await page.route('https://media.example.test/**', route => route.fulfill({
    contentType: 'image/png', path: 'demo/public/favicon.png',
  }));
  await openHarness(page, '/tests/harness/?markdown');
});

async function enable(page: Page, html = '<p>가나다</p>') {
  await page.evaluate(source => {
    const { editors: { a }, Image } = window.harness;
    a.setOptions({ extensions: [...a.extensions, Image] });
    a.setHTML(source, { history: false });
  }, html);
}

test('images are opt-in and keep the caret between the image and the following text', async ({ page }) => {
  await page.evaluate(img => window.harness.editors.a.setHTML(img), image);
  expect(await getHTML(page)).toBe('');
  await enable(page);
  await select(page, '나');
  await execute(page, 'insertImage', { src: url, alt: '표지' });
  expect(await getHTML(page)).toBe(`<p>가${image}다</p>`);
  await page.keyboard.insertText('글');
  expect(await getHTML(page)).toBe(`<p>가${image}글다</p>`);
  await page.evaluate(() => {
    const editor = window.harness.editors.a;
    editor.history.undo();
    editor.history.undo();
  });
  expect(await getHTML(page)).toBe('<p>가나다</p>');
  expect(await page.evaluate(() => window.harness.editors.a.getSelectedText())).toBe('나');
  await page.evaluate(() => window.harness.editors.a.history.redo());
  expect(await getHTML(page)).toBe(`<p>가${image}다</p>`);
});

test('an image on an empty line hides the placeholder without spending the text budget', async ({ page }) => {
  await enable(page, '<p><br></p>');
  const field = page.locator('.editor-a');
  await field.focus();
  await page.evaluate(() => window.harness.editors.a.setOptions({ maxLength: 3 }));
  await execute(page, 'insertImage', { src: url, alt: '표지' });
  expect(await getHTML(page)).toBe(`<p>${image}</p>`);
  await expect(field).not.toHaveAttribute('data-empty');
  await paste(page, { text: '한👨‍👩‍👧‍👦\n끝' });
  expect(await page.evaluate(() => {
    const { a } = window.harness.editors;
    return [a.getText(), a.getCharacterCount(), a.getWordCount(), a.isEmpty()];
  })).toEqual(['한👨‍👩‍👧‍👦\n', 3, 1, false]);
  await paste(page, { html: image });
  await expect(field.locator('img')).toHaveCount(2);
});

test('click, resize, edit alt text and remove only the selected image with undo', async ({ page }) => {
  await enable(page, `<p>${image}${image}</p>`);
  await page.locator('.editor-a img').last().click();
  expect(await page.evaluate(() => window.harness.editors.a.isActive('image'))).toBe(true);
  await execute(page, 'updateImage', { width: 48, height: 36, alt: '작은 표지' });
  expect((await getJSON(page)).content[0].content).toEqual([
    { type: 'image', attrs: { src: url, alt: '표지' } },
    { type: 'image', attrs: { src: url, alt: '작은 표지', width: '48', height: '36' } },
  ]);
  await execute(page, 'updateImage', { width: 64, height: null });
  const resized = `<p>${image}<img src="${url}" alt="작은 표지" width="64"></p>`;
  expect(await getHTML(page)).toBe(resized);
  await execute(page, 'removeImage');
  expect(await getHTML(page)).toBe(`<p>${image}</p>`);
  await page.evaluate(() => window.harness.editors.a.history.undo());
  expect(await getHTML(page)).toBe(resized);
});

test('load, paste, commands and serializers enforce the image policy without erasing selected text', async ({ page }) => {
  await page.evaluate(() => {
    const { editors: { a }, Image } = window.harness;
    a.setOptions({ extensions: [...a.extensions, Image.configure({ allowSource: url => url.hostname === 'media.example.test' })] });
  });
  const blocked: string[] = [];
  await page.route('https://bad.example.test/**', route => {
    blocked.push(route.request().url());
    return route.abort();
  });
  const bad = ['javascript:alert(1)', 'data:image/png;base64,abc', 'blob:x', '//bad.test', 'mailto:user@example.com',
    'https://user:pwd@media.example.test/file', 'https://bad.example.test/file'];
  const unsafe = bad.map(src => `<img src="${src}">`).join('');
  const source = `<p>${unsafe}<strong><img src="${url}" alt="표지" width="0" height="1px" srcset="x" onerror="alert(1)"></strong>끝</p>`;
  const expected = `<p><strong>${image}</strong>끝</p>`;
  const result = await page.evaluate(html => {
    const { editors: { a }, toHTML, toJSON } = window.harness;
    a.setHTML(html);
    const el = document.createElement('template');
    el.innerHTML = html;
    const root = el.content.ownerDocument.createElement('div');
    root.append(el.content);
    return [a.el!.innerHTML, toHTML(root, a.extensions), toJSON(root, a.extensions)];
  }, source);
  expect(result).toEqual([expected, expected, await getJSON(page)]);
  expect((await getJSON(page)).content[0].content?.[0]).toEqual({
    type: 'image', attrs: { src: url, alt: '표지' }, marks: [{ type: 'bold' }],
  });
  await select(page, '끝');
  for (const src of bad) await execute(page, 'insertImage', { src });
  await paste(page, { html: unsafe });
  expect(await getHTML(page)).toBe(expected);
  await paste(page, { html: image });
  expect(await getHTML(page)).toBe(`<p><strong>${image}</strong>${image}</p>`);
  await page.evaluate(() => {
    const editor = window.harness.editors.a as MarkdownEditorInstance;
    editor.setMarkdown('![blocked](https://bad.example.test/file)');
  });
  await expect(page.locator('.editor-a img')).toHaveCount(0);
  expect(blocked).toEqual([]);
});

test('Markdown preserves source and alt text only with the image extension', async ({ page }) => {
  await enable(page);
  const markdown = `한![표지](${url})글`;
  expect(await page.evaluate(source => {
    const editor = window.harness.editors.a as MarkdownEditorInstance;
    editor.setMarkdown(source);
    return [editor.getHTML(), editor.getMarkdown()];
  }, markdown)).toEqual([`<p>한${image}글</p>`, markdown]);
});

test('disabling images restores the placeholder in an image-only document', async ({ page }) => {
  await enable(page, `<p>${image}</p>`);
  await page.evaluate(() => {
    const { editors: { a }, extensions } = window.harness;
    a.setOptions({ extensions });
  });
  await expect(page.locator('.editor-a img')).toHaveCount(0);
  expect(await page.evaluate(() => window.harness.editors.a.isEmpty())).toBe(true);
  await expect(page.locator('.editor-a')).toHaveAttribute('data-empty', '');
});

test('undo remaps the caret after an image when a neighboring mark is disabled', async ({ page }) => {
  await enable(page, `<p><strong>가</strong>${image}나다</p>`);
  await page.evaluate(() => {
    const { editors: { a }, Image } = window.harness;
    getSelection()!.collapse(a.el!.firstChild!.lastChild, 1);
    a.insertText('!');
    a.setOptions({ extensions: [Image] });
    a.history.undo();
    a.insertText('?');
  });
  expect(await getHTML(page)).toBe(`<p>가${image}나?다</p>`);
});

test('a block selection includes an image-only final paragraph', async ({ page }) => {
  await enable(page, `<p>가</p><p>${image}</p>`);
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    getSelection()!.setBaseAndExtent(a.el!.firstChild!, 0, a.el!.lastChild!, 1);
    a.execute('setHeading', 2);
  });
  expect(await getHTML(page)).toBe(`<h2>가</h2><h2>${image}</h2>`);
});

test('block paste reserves the newline next to an image-only paragraph', async ({ page }) => {
  await enable(page, `<p>${image}</p>`);
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setOptions({ maxLength: 5 });
    getSelection()!.collapse(a.el!.firstChild, 1);
  });
  await paste(page, { html: '<p>가나</p><p>👨‍👩‍👧‍👦마</p>' });
  expect(await getHTML(page)).toBe(`<p>${image}</p><p>가나</p><p>👨‍👩‍👧‍👦</p>`);
  expect(await page.evaluate(() => window.harness.editors.a.getCharacterCount())).toBe(5);
});

test('a trailing caret placeholder after a photo never adds a character', async ({ page }) => {
  await enable(page, `<p>${image}<br></p><p>A<br>${image}${image}<br></p>`);
  expect(await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.focus();
    getSelection()!.selectAllChildren(a.el!);
    return [a.getText(), a.getSelectedText(), a.getCharacterCount()];
  })).toEqual(['\nA\n', '\nA\n', 3]);
});

test('images separate visible characters and words without using the text budget', async ({ page }) => {
  await enable(page, `<p>ᄀ${image}ᅡ</p>`);
  const counts = () => page.evaluate(() => {
    const { a } = window.harness.editors;
    return [a.getText(), a.getCharacterCount(), a.getWordCount()];
  });
  expect(await counts()).toEqual(['가', 2, 2]);
  await page.evaluate(source => {
    const { a } = window.harness.editors;
    a.setOptions({ maxLength: 1 });
    a.setHTML(source, { history: false });
    a.focus();
    getSelection()!.collapse(a.el!.firstChild, 2);
    a.insertText('🇷');
  }, `<p>🇰${image}</p>`);
  expect(await getHTML(page)).toBe(`<p>🇰${image}</p>`);
  await paste(page, { text: '🇷' });
  expect(await getHTML(page)).toBe(`<p>🇰${image}</p>`);
  await page.evaluate(() => window.harness.editors.a.setOptions({ maxLength: 2 }));
  await paste(page, { text: '🇷끝' });
  expect(await getHTML(page)).toBe(`<p>🇰${image}🇷</p>`);
  await page.evaluate(() => getSelection()!.selectAllChildren(window.harness.editors.a.el!.firstChild!));
  await paste(page, { html: `<p>👍${image}🏿끝</p>` });
  expect(await getHTML(page)).toBe(`<p>👍${image}🏿</p>`);
});

test('removing images by policy keeps the external control focused', async ({ page }) => {
  await enable(page, `<p>text${image}right</p>`);
  const focused = await page.evaluate(() => {
    const { editors: { a }, extensions } = window.harness;
    a.focus();
    getSelection()!.collapse(a.el!.firstChild!.firstChild, 2);
    const button = document.body.appendChild(document.createElement('button'));
    button.focus();
    a.setOptions({ extensions });
    return document.activeElement === button;
  });
  expect(focused).toBe(true);
  expect(await getHTML(page)).toBe('<p>textright</p>');
});

test('paste keeps images up to the last fitting grapheme even at the limit', async ({ page }) => {
  await enable(page, '<p>가</p>');
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setOptions({ maxLength: 2 });
    getSelection()!.collapse(a.el!.firstChild, 1);
  });
  await paste(page, { html: `👨‍👩‍👧‍👦${image}다` });
  expect(await getHTML(page)).toBe(`<p>가👨‍👩‍👧‍👦${image}</p>`);
  await paste(page, { html: `<strong>${image}라</strong>` });
  expect(await getHTML(page)).toBe(`<p>가👨‍👩‍👧‍👦${image}<strong>${image}</strong></p>`);
  expect(await page.evaluate(() => window.harness.editors.a.getCharacterCount())).toBe(2);
});

test('a rejected image inside a mark does not replace the selection', async ({ page }) => {
  await enable(page);
  await select(page, '나');
  await paste(page, { html: '<strong><img src="data:,"></strong>' });
  expect(await getHTML(page)).toBe('<p>가나다</p>');
  await paste(page, { html: image, text: url });
  expect(await getHTML(page)).toBe(`<p>가${image}다</p>`);
});

test('an image rejected inside blocks cannot erase the selected content', async ({ page }) => {
  await enable(page);
  await select(page, '가나다');
  const denied = '<img src="data:,">';
  for (const html of [`<p>${denied}</p><p>${denied}</p>`, `<h2>${denied}</h2>`, `<ul><li>${denied}</li></ul>`]) {
    await paste(page, { html });
    expect(await getHTML(page)).toBe('<p>가나다</p>');
  }
});

for (const disable of [true, false]) {
  test(`changing the image ${disable ? 'extension' : 'policy'} does not consume undo`, async ({ page }) => {
    await enable(page, `<p>${image}</p><p>글</p>`);
    expect(await page.evaluate(remove => {
      const { editors: { a }, extensions, Image } = window.harness;
      getSelection()!.collapse(a.el!.lastChild!.firstChild, 1);
      a.insertText('자');
      a.setOptions({ extensions: remove ? extensions : [...extensions, Image.configure({ allowSource: () => false })] });
      const visible = a.el!.querySelectorAll('img').length;
      a.history.undo();
      return [visible, a.el!.innerHTML, a.getHTML(), a.history.canUndo()];
    }, disable)).toEqual([0, '<p></p><p>글</p>', '<p></p><p>글</p>', false]);
  });
}

test('HTML and JSON read the current block list during composition', async ({ page }) => {
  await enable(page);
  expect(await page.evaluate(() => {
    const { a } = window.harness.editors;
    const root = a.el!;
    root.dispatchEvent(new CompositionEvent('compositionstart'));
    root.firstChild!.firstChild!.nodeValue = '한글';
    const updated = a.getJSON().content[0].content?.[0].text;
    const p = document.createElement('p');
    p.textContent = '한';
    root.append(p);
    const html = a.getHTML();
    p.remove();
    const count = a.getJSON().content.length;
    root.dispatchEvent(new CompositionEvent('compositionend'));
    return [updated, html, count];
  })).toEqual(['한글', '<p>한글</p><p>한</p>', 1]);
});

test('changing the image policy during composition does not bypass maxLength', async ({ page }) => {
  await enable(page, `<p>${image}</p><p>글</p>`);
  expect(await page.evaluate(() => {
    const { editors: { a }, extensions } = window.harness;
    a.setOptions({ maxLength: 2 });
    const root = a.el!;
    root.dispatchEvent(new CompositionEvent('compositionstart'));
    root.lastChild!.firstChild!.nodeValue = '글자';
    a.setOptions({ extensions });
    root.dispatchEvent(new CompositionEvent('compositionend', { data: '자' }));
    return [a.getHTML(), a.getCharacterCount(), a.history.canUndo()];
  })).toEqual(['<p></p><p>글</p>', 2, false]);
});

test('a source check cannot insert an image into a replacement document', async ({ page }) => {
  const html = await page.evaluate(src => {
    const { editors: { a }, Image } = window.harness;
    const image = Image.configure({
      allowSource() {
        a.setHTML('<p>다른 문서</p>', { history: false });
        return true;
      },
    });
    a.setOptions({ extensions: [image] });
    a.setHTML('<p>가나다</p>');
    a.el!.focus();
    getSelection()!.collapse(a.el!.firstChild!.firstChild, 1);
    a.execute('insertImage', { src });
    return a.el!.innerHTML;
  }, url);
  expect(html).toBe('<p>다른 문서</p>');
});
