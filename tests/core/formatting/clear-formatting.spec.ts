import { expect, test } from '@playwright/test';
import { execute, getHTML, openHarness, redoKey, select, setContent, undoKey } from '../../harness/helpers';

test.beforeEach(({ page }) => openHarness(page));

test('clearing a selected soft break removes its link and preserves the text on both sides', async ({ page }) => {
  const link = '<a href="https://example.com">';
  const original = `<p>${link}<strong>one<br>two</strong></a></p>`;
  await setContent(page, original);
  await select(page, { text: 'one', at: 'end' }, { text: 'two', at: 'start' });
  await execute(page, 'clearFormatting');
  const cleared = `<p>${link}<strong>one</strong></a><br>${link}<strong>two</strong></a></p>`;
  expect(await getHTML(page)).toBe(cleared);
  expect(await page.evaluate(() => window.harness.editors.a.getSelectedText())).toBe('\n');
  await undoKey(page);
  expect(await getHTML(page)).toBe(original);
  await redoKey(page);
  expect(await getHTML(page)).toBe(cleared);
  expect(await page.evaluate(() => window.harness.editors.a.getSelectedText())).toBe('\n');
});

test('clearing a backward selection keeps its leading and trailing breaks selected', async ({ page }) => {
  await setContent(page, '<p><mark>one<br><em>two</em><br>three</mark></p>');
  await select(page, { text: 'three', at: 'start' }, { text: 'one', at: 'end' });
  await execute(page, 'clearFormatting');
  expect(await getHTML(page)).toBe('<p><mark>one</mark><br>two<br><mark>three</mark></p>');
  expect(await page.evaluate(() => {
    const selection = getSelection()!;
    const range = selection.getRangeAt(0);
    const backward = selection.anchorNode === range.endContainer && selection.anchorOffset === range.endOffset;
    return [window.harness.editors.a.getSelectedText(), backward];
  })).toEqual(['\ntwo\n', true]);
});

test('clearing a range keeps the selected paragraph boundary and only clears selected marks', async ({ page }) => {
  await setContent(page, '<p><em>one</em></p><h2><strong>two<br>three</strong></h2><p><u>four</u></p>');
  await select(page, { text: 'one', at: 'end' }, { text: 'four', at: 'start' });
  await execute(page, 'clearFormatting');
  expect(await getHTML(page)).toBe('<p><em>one</em></p><h2>two<br>three</h2><p><u>four</u></p>');
  expect(await page.evaluate(() => window.harness.editors.a.getSelectedText())).toBe('\ntwo\nthree\n');
});

test('clearFormatting clears only selected marks, preserving blocks and surrounding formatting', async ({ page }) => {
  await setContent(page, '<h2><strong>ab<em>cd</em>ef</strong></h2><p><a href="https://example.com">ghi</a></p>');
  await select(page, { text: 'ab', at: 1 }, { text: 'ghi', at: 2 });
  await execute(page, 'clearFormatting');
  expect(await getHTML(page)).toBe('<h2><strong>a</strong>bcdef</h2><p>gh<a href="https://example.com">i</a></p>');
  expect(await page.evaluate(() => window.harness.editors.a.getSelectedText())).toBe('bcdef\ngh');
  await undoKey(page);
  expect(await getHTML(page)).toContain('<em>cd</em>');
});

test('a registered clearFormatting command has priority', async ({ page }) => {
  await select(page, 'Hello World');
  await page.evaluate(() => window.harness.editors.a.setOptions({
    extensions: [{ name: 'app', commands: { clearFormatting: e => e.insertText('custom') } }],
  }));
  await execute(page, 'clearFormatting');
  expect(await getHTML(page)).toBe('<p>custom</p>');
});

test('a backward selection keeps its direction after clearing nested marks', async ({ page }) => {
  await setContent(page, '<p><strong><em>middle</em></strong></p>');
  await select(page, { text: 'middle', at: 5 }, { text: 'middle', at: 1 });
  await execute(page, 'clearFormatting');
  expect(await getHTML(page)).toBe('<p><strong><em>m</em></strong>iddl<strong><em>e</em></strong></p>');
  expect(await page.evaluate(() => getSelection()!.anchorOffset > getSelection()!.focusOffset)).toBe(true);
});
