import { expect, test, type Page } from '@playwright/test';
import { caret, execute, getHTML, loadDocument, openHarness, paste, redoKey, select, undoKey } from '../../harness/helpers';

test.beforeEach(({ page }) => openHarness(page));

const counts = (page: Page) => page.evaluate(() => {
  const editor = window.harness.editors.a;
  return [editor.getText(), editor.getCharacterCount(), editor.getWordCount()];
});

test('one count covers Korean Jamo, emoji, combined accents, formatting, breaks and words', async ({ page }) => {
  await loadDocument(page, '<p>한 <strong>👨‍👩‍👧‍👦</strong> 👍🏽 🇰🇷</p><p>é<br>hello!</p>');
  expect(await counts(page)).toEqual(['한 👨‍👩‍👧‍👦 👍🏽 🇰🇷\né\nhello!', 16, 3]);
  await caret(page, 'hello');
  await page.keyboard.type('a');
  expect((await counts(page))[1]).toBe(17);
  await undoKey(page);
  expect((await counts(page))[1]).toBe(16);
});

test('typing and paste use exactly the displayed count, including a selection and newline', async ({ page }) => {
  await loadDocument(page, '<p>한글</p>', 5);
  await caret(page, '한글');
  await paste(page, { text: '👨‍👩‍👧‍👦\n👍🏽overflow' });
  expect(await counts(page)).toEqual(['한글👨‍👩‍👧‍👦\n👍🏽', 5, 1]);
  await page.keyboard.type('X');
  expect((await counts(page))[1]).toBe(5);
  await select(page, '한글');
  await paste(page, { text: '한🇰🇷overflow' });
  expect(await counts(page)).toEqual(['한🇰🇷👨‍👩‍👧‍👦\n👍🏽', 5, 1]);
  await undoKey(page);
  expect((await counts(page))[0]).toBe('한글👨‍👩‍👧‍👦\n👍🏽');
  await redoKey(page);
  expect((await counts(page))[1]).toBe(5);
});

test('overflow is rejected without replacing the selection or changing undo history', async ({ page }) => {
  await loadDocument(page, '<p>한글</p>', 2);
  await select(page, '한');
  await page.keyboard.insertText('ab');
  expect(await getHTML(page)).toBe('<p>한글</p>');
  expect(await page.evaluate(() => window.harness.editors.a.history.canUndo())).toBe(false);
  await page.keyboard.insertText('👨‍👩‍👧‍👦');
  expect(await counts(page)).toEqual(['👨‍👩‍👧‍👦글', 2, 1]);
});

test('rich paste clips at the same boundary even across nested marks', async ({ page }) => {
  await loadDocument(page, '<p>A</p>', 3);
  await caret(page, 'A');
  await paste(page, { html: '<p><strong>👍</strong><em>🏽한글</em>more</p>' });
  expect(await getHTML(page)).toBe('<p>A<strong>👍</strong><em>🏽한</em></p>');
  expect((await counts(page))[1]).toBe(3);
});

test('loading preserves existing oversized content and allows deletion', async ({ page }) => {
  await loadDocument(page, '<p>abcd</p>', 0);
  await caret(page, 'abcd');
  await page.keyboard.type('z');
  await page.keyboard.press('Backspace');
  expect(await getHTML(page)).toBe('<p>abc</p>');
  await page.evaluate(() => window.harness.editors.a.setOptions({ maxLength: undefined }));
  await page.keyboard.type('z');
  expect(await getHTML(page)).toBe('<p>abcz</p>');
});

test('plain and rich paste retain paragraph boundaries within the visible limit', async ({ page }) => {
  await loadDocument(page, '<p>before</p>', 4);
  await select(page, 'before');
  await paste(page, { html: '<p>한👍🏽</p><p><strong>👨‍👩‍👧‍👦more</strong></p>' });
  expect(await counts(page)).toEqual(['한👍🏽\n👨‍👩‍👧‍👦', 4, 1]);
});

test('the limit tracks edits even when a grapheme spans several keystrokes', async ({ page }) => {
  await loadDocument(page, '<p>👍</p>', 1);
  await caret(page, '👍');
  await page.keyboard.insertText('🏽');
  expect(await counts(page)).toEqual(['👍🏽', 1, 0]);
  await page.keyboard.press('Enter');
  expect(await counts(page)).toEqual(['👍🏽', 1, 0]);
  await page.evaluate(() => window.harness.editors.a.insertText('X'));
  expect(await counts(page)).toEqual(['👍🏽', 1, 0]);
});

test('pasting a modifier at the limit can finish an emoji without consuming another character', async ({ page }) => {
  await loadDocument(page, '<p>👍</p>', 1);
  await caret(page, '👍');
  await paste(page, { text: '🏽more' });
  expect(await counts(page)).toEqual(['👍🏽', 1, 0]);
});

test('a counter subscribed to selection changes reuses both counts until text changes', async ({ page }) => {
  const calls = await page.evaluate(() => {
    const { a } = window.harness.editors;
    const original = Intl.Segmenter.prototype.segment;
    let calls = 0;
    Intl.Segmenter.prototype.segment = function (text) {
      calls++;
      return original.call(this, text);
    };
    try {
      a.setHTML('<p>한글 👍🏽</p>');
      a.getCharacterCount();
      a.getWordCount();
      const first = calls;
      a.focus();
      getSelection()!.collapse(a.el!.firstChild!.firstChild, 1);
      a.getCharacterCount();
      a.getWordCount();
      const second = calls;
      a.insertText('A');
      a.getCharacterCount();
      a.getWordCount();
      return [first, second, calls];
    } finally {
      Intl.Segmenter.prototype.segment = original;
    }
  });
  expect(calls).toEqual([2, 2, 4]);
});

test('pasting multiple paragraphs between words budgets for the additional line breaks', async ({ page }) => {
  await loadDocument(page, '<p>AB</p>', 7);
  await caret(page, 'A');
  await paste(page, { html: '<p>C</p><p>DEFGH</p>' });
  expect((await counts(page)).slice(0, 2)).toEqual(['A\nC\nD\nB', 7]);
});

test('the same visible count holds after replacing a selection across blocks', async ({ page }) => {
  await loadDocument(page, '<p>A👍🏽</p><p>한B</p>', 5);
  await select(page, '👍🏽', '한');
  await paste(page, { text: 'x👨‍👩‍👧‍👦z more' });
  expect((await counts(page)).slice(0, 2)).toEqual(['Ax👨‍👩‍👧‍👦zB', 5]);
});

test('per-block counts follow the complete text when neighbors change or history moves', async ({ page }) => {
  const results = await page.evaluate(() => {
    const editor = window.harness.editors.a;
    const snapshots: number[][] = [];
    const check = () => snapshots.push([editor.getCharacterCount(), Array.from(new Intl.Segmenter().segment(editor.getText())).length]);
    editor.setHTML('<p>한</p><p>👍🏽</p><p><br></p><ol><li>A</li><li>B</li></ol>');
    check();
    editor.change(() => { editor.el!.children[1].remove(); });
    check();
    editor.history.undo();
    check();
    editor.history.redo();
    check();
    editor.setHTML('<pre>line</pre><p>one<br>two</p>');
    editor.change(() => { editor.el!.children[0].append('\r'); });
    check();
    editor.change(() => { editor.el!.lastChild!.remove(); });
    check();
    return snapshots;
  });
  for (const [count, full] of results) expect(count).toBe(full);
});

test('rejected input preserves the saved selection and the next typing format', async ({ page }) => {
  await loadDocument(page, '<p>x</p>', 2);
  await caret(page, 'x');
  await execute(page, 'toggleBold');
  const saved = await page.evaluateHandle(() => window.harness.editors.a.getSelection());
  await page.keyboard.insertText('한글');
  expect(await page.evaluate(saved => window.harness.editors.a.restoreSelection(saved), saved)).toBe(true);
  await page.keyboard.insertText('한');
  expect(await getHTML(page)).toBe('<p>x<strong>한</strong></p>');
});

test('counts agree with the current text after disabling block extensions', async ({ page }) => {
  await loadDocument(page, '<h1>one</h1><h2>two</h2>');
  await page.evaluate(() => window.harness.editors.a.setOptions({ extensions: [] }));
  const [text, count, words] = await counts(page);
  expect(count).toBe(String(text).length);
  expect(words).toBe(String(text).split(/\s+/).length);
});

test('pasting over a selection can shorten a document loaded above its limit', async ({ page }) => {
  await loadDocument(page, '<p>ABCDEF</p>', 2);
  await select(page, 'AB');
  await paste(page, { text: 'X' });
  expect(await getHTML(page)).toBe('<p>XCDEF</p>');
});
