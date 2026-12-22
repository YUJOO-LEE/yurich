import { expect, test, type Page } from '@playwright/test';
import { caret, getHTML, openHarness, paste, select, undoKey } from './helpers';

test.beforeEach(({ page }) => openHarness(page));

const load = (page: Page, html: string, maxLength: number) => page.evaluate(({ html, maxLength }) => {
  const editor = window.harness.editors.a;
  editor.setOptions({ maxLength });
  editor.setHTML(html, { history: false });
}, { html, maxLength });

const read = (page: Page) => page.evaluate(() => {
  const editor = window.harness.editors.a;
  return [editor.getText(), editor.getCharacterCount()];
});

test('the clipped fragment retains its block boundaries even when only one block fits', async ({ page }) => {
  for (const html of ['<h2>12345</h2>', '<ul><li>12345</li></ul>', '<p>12345</p><p>6</p>']) {
    await load(page, '<p>AB</p>', 6);
    await caret(page, 'A');
    await paste(page, { html });
    expect(await read(page)).toEqual(['A\n12\nB', 6]);
    await undoKey(page);
    expect(await getHTML(page)).toBe('<p>AB</p>');
  }
});

test('a rich paste across paragraphs replaces both ends and ignores source indentation', async ({ page }) => {
  await load(page, '<p>AB</p><p>CD</p>', 5);
  await select(page, 'AB', 'CD');
  await paste(page, { html: '<p>한글</p>\n  <p>👍🏽한글</p>' });
  expect(await read(page)).toEqual(['한글\n👍🏽한', 5]);
  await undoKey(page);
  expect(await page.evaluate(() => window.harness.editors.a.getSelectedText())).toBe('AB\nCD');
});

test('the cut can fall between consecutive breaks or empty blocks', async ({ page }) => {
  await load(page, '<p>AB</p>', 4);
  await caret(page, 'A');
  await paste(page, { html: '<p>x<br><br>y</p>' });
  expect(await read(page)).toEqual(['Ax\nB', 4]);
  await load(page, '<p>AB</p>', 6);
  await caret(page, 'A');
  await paste(page, { html: '<p>x</p><p><br></p><p>y</p>' });
  expect(await read(page)).toEqual(['A\nx\n\nB', 6]);
  await load(page, '<p>AB</p>', 7);
  await caret(page, 'A');
  await paste(page, { html: '<h2>x<br><br>y</h2>' });
  expect(await read(page)).toEqual(['A\nx\n\n\nB', 7]);
});

test('a formatted modifier finishes an emoji even at the limit', async ({ page }) => {
  await load(page, '<p>👍</p>', 1);
  await caret(page, '👍');
  await paste(page, { html: '<p><strong>🏽more</strong></p>' });
  expect(await read(page)).toEqual(['👍🏽', 1]);
  expect(await getHTML(page)).toBe('<p>👍<strong>🏽</strong></p>');
});

test('clearing marks on an empty line leaves the same space for paste', async ({ page }) => {
  await load(page, '<p><strong><br></strong></p>', 1);
  const before = await read(page);
  await page.evaluate(() => {
    const editor = window.harness.editors.a;
    editor.focus();
    getSelection()!.selectAllChildren(editor.el!.querySelector('strong')!);
    editor.execute('clearFormatting');
  });
  expect(await getHTML(page)).toBe('<p><br></p>');
  expect(before).toEqual(['', 0]);
  expect(await read(page)).toEqual(before);
  await paste(page, { text: '한글' });
  expect(await read(page)).toEqual(['한', 1]);
});

test('a selection spanning a code block keeps the unmerged line break in its budget', async ({ page }) => {
  await load(page, '<pre>AB</pre><p>CD</p>', 5);
  await select(page, 'B', 'C');
  await paste(page, { text: '123456' });
  expect(await read(page)).toEqual(['A12\nD', 5]);
});

test('cutting after a nested paragraph preserves the following line in a quote', async ({ page }) => {
  await load(page, '<p>AB</p>', 6);
  await caret(page, 'A');
  await paste(page, { html: '<blockquote><p>x</p>abc</blockquote>' });
  expect(await read(page)).toEqual(['A\nx\n\nB', 6]);
});

test('graphemes can join either side of a paste at a mark boundary', async ({ page }) => {
  await load(page, '<p><strong>👍</strong>한글</p>', 3);
  await caret(page, '한', 0);
  await paste(page, { text: '🏽more' });
  expect(await read(page)).toEqual(['👍🏽한글', 3]);
  await load(page, '<p>🇷</p>', 1);
  await caret(page, '🇷', 0);
  await paste(page, { text: '🇰' });
  expect(await read(page)).toEqual(['🇰🇷', 1]);
});

test('only the prefix that completes the next formatted grapheme fits at the limit', async ({ page }) => {
  for (const [prefix, suffix] of [['🇰', '🇷'], ['👨‍👩‍', '👧']]) {
    await load(page, '<p>한<strong>' + suffix + '</strong></p>', 2);
    await caret(page, '한');
    await paste(page, { text: prefix + 'abc' });
    expect(await read(page)).toEqual(['한' + prefix + suffix, 2]);
    expect(await getHTML(page)).toBe('<p>한' + prefix + '<strong>' + suffix + '</strong></p>');
  }
});

test('a line break prevents a pasted flag from combining across lines', async ({ page }) => {
  await load(page, '<p>한<br><strong>🇷</strong></p>', 4);
  await caret(page, '한');
  await paste(page, { text: 'a🇰bc' });
  expect(await read(page)).toEqual(['한a\n🇷', 4]);

  await load(page, '<p>🇰<br>한</p>', 4);
  await caret(page, '한', 0);
  await paste(page, { text: '🇷abc' });
  expect(await read(page)).toEqual(['🇰\n🇷한', 4]);
});
