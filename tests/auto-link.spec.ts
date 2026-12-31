import { expect, test } from '@playwright/test';
import { caret, freezeTypingClock, getHTML, openHarness, paste, select, setContent, undoKey } from './helpers';

test.beforeEach(({ page }) => openHarness(page));

const url = 'https://example.com/wiki_(A)';
const anchor = `<a href="${url}">${url}</a>`;

for (const key of ['Enter', 'Shift+Enter']) {
  test(`${key} links a URL before the rest of a formatted line and keeps the new caret`, async ({ page }) => {
    await setContent(page, `<p><strong>See ${url} tail</strong></p>`);
    await caret(page, url);
    await page.keyboard.press(key);
    expect(await getHTML(page)).toContain(`<strong>See ${anchor}`);
    await freezeTypingClock(page);
    await page.keyboard.type('next');
    expect((await page.evaluate(() => window.harness.editors.a.getText())).replaceAll('\u00a0', ' '))
      .toBe(`See ${url}\nnext tail`);
    await undoKey(page);
    expect(await getHTML(page)).toContain(anchor);
    await undoKey(page);
    expect(await getHTML(page)).not.toContain('<a');
  });
}

test('Enter in a task links the URL in a separate undo step and respects autoLink and maxLength', async ({ page }) => {
  await page.evaluate(() => {
    const { editors: { a }, extensions, TaskList } = window.harness;
    a.setOptions({ extensions: [...extensions, TaskList] });
  });
  const items = page.locator('.editor-a li');
  for (const label of [url, `<p>${url}</p>`]) {
    const source = `<ol><li data-checked="true">${label}</li></ol>`;
    for (const [autoLink, limit] of [[true, url.length + 1], [false, url.length + 1], [true, url.length]] as const) {
      await page.evaluate(({ source, autoLink, limit }) => {
        const a = window.harness.editors.a;
        a.setOptions({ autoLink, maxLength: limit });
        a.setHTML(source, { history: false });
      }, { source, autoLink, limit });
      await caret(page, url);
      const before = await getHTML(page);
      await page.keyboard.press('Enter');
      if (limit > url.length) {
        expect(await items.allTextContents()).toEqual([url, '']);
        if (autoLink) {
          expect(await getHTML(page)).toContain(anchor);
          await undoKey(page);
          expect(await items.allTextContents()).toEqual([url, '']);
        }
        expect(await getHTML(page)).not.toContain('<a');
        await undoKey(page);
      }
      expect(await getHTML(page)).toBe(before);
    }
  }
});

test('a balanced URL keeps its own parentheses inside sentence punctuation', async ({ page }) => {
  await select(page, 'Hello World');
  await page.keyboard.type(`(${url}). `);
  await paste(page, { text: `（${url}）。` });
  expect((await getHTML(page)).replace('&nbsp;', ' ')).toBe(`<p>(${anchor}). （${anchor}）。</p>`);
});

test('a URL pasted across an existing link or code uses normal text replacement', async ({ page }) => {
  for (const middle of [anchor, '<code>code</code>', '</p><pre>block</pre><p>']) {
    await setContent(page, `<p>first ${middle} last</p>`);
    await select(page, 'first', 'last');
    await paste(page, { text: 'https://other.test' });
    expect(await getHTML(page)).toBe('<p>https://other.test</p>');
  }
});

test('inline markup never turns a URL prefix into a different destination', async ({ page }) => {
  await select(page, 'Hello World');
  const split = 'https://exam<em>ple.com</em>/wiki';
  await paste(page, { html: `<p>${split}<br><strong>${url}</strong></p><p>${url}</p>` });
  expect(await getHTML(page)).toBe(`<p>${split}<br><strong>${anchor}</strong></p><p>${anchor}</p>`);
});

test('a rich paste links complete addresses but leaves the truncated one plain', async ({ page }) => {
  const prefix = 'https://exam';
  await page.evaluate(limit => window.harness.editors.a.setOptions({ maxLength: limit }), url.length + 1 + prefix.length);
  await select(page, 'Hello World');
  await paste(page, { html: `<p><em>${url} ${url}</em></p>` });
  expect(await getHTML(page)).toBe(`<p><em>${anchor} ${prefix}</em></p>`);
});
