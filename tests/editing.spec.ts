import { expect, test, type Page } from '@playwright/test';
import { caret, execute, getHTML, openHarness, paste, redoKey, select, setContent, undoKey } from './helpers';

test.beforeEach(({ page }) => openHarness(page));

const configure = (page: Page, html: string, maxLength?: number) => page.evaluate(({ html, maxLength }) => {
  const editor = window.harness.editors.a;
  editor.setOptions({ maxLength });
  editor.setHTML(html, { history: false });
}, { html, maxLength });

const counts = (page: Page) => page.evaluate(() => {
  const editor = window.harness.editors.a;
  return [editor.getText(), editor.getCharacterCount(), editor.getWordCount()];
});

test('one count covers Korean Jamo, emoji, combined accents, formatting, breaks and words', async ({ page }) => {
  await configure(page, '<p>한 <strong>👨‍👩‍👧‍👦</strong> 👍🏽 🇰🇷</p><p>é<br>hello!</p>');
  expect(await counts(page)).toEqual(['한 👨‍👩‍👧‍👦 👍🏽 🇰🇷\né\nhello!', 16, 3]);
  await caret(page, 'hello');
  await page.keyboard.type('a');
  expect((await counts(page))[1]).toBe(17);
  await undoKey(page);
  expect((await counts(page))[1]).toBe(16);
});

test('typing and paste use exactly the displayed count, including a selection and newline', async ({ page }) => {
  await configure(page, '<p>한글</p>', 5);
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
  await configure(page, '<p>한글</p>', 2);
  await select(page, '한');
  await page.keyboard.insertText('ab');
  expect(await getHTML(page)).toBe('<p>한글</p>');
  expect(await page.evaluate(() => window.harness.editors.a.history.canUndo())).toBe(false);
  await page.keyboard.insertText('👨‍👩‍👧‍👦');
  expect(await counts(page)).toEqual(['👨‍👩‍👧‍👦글', 2, 1]);
});

test('rich paste clips at the same boundary even across nested marks', async ({ page }) => {
  await configure(page, '<p>A</p>', 3);
  await caret(page, 'A');
  await paste(page, { html: '<p><strong>👍</strong><em>🏽한글</em>more</p>' });
  expect(await getHTML(page)).toBe('<p>A<strong>👍</strong><em>🏽한</em></p>');
  expect((await counts(page))[1]).toBe(3);
});

test('loading preserves existing oversized content and allows deletion', async ({ page }) => {
  await configure(page, '<p>abcd</p>', 0);
  await caret(page, 'abcd');
  await page.keyboard.type('z');
  await page.keyboard.press('Backspace');
  expect(await getHTML(page)).toBe('<p>abc</p>');
  await page.evaluate(() => window.harness.editors.a.setOptions({ maxLength: undefined }));
  await page.keyboard.type('z');
  expect(await getHTML(page)).toBe('<p>abcz</p>');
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

const url = 'https://example.com/path';
const anchor = '<a href="' + url + '">' + url + '</a>';
test('space links the preceding URL, keeps punctuation out and undoes just the link', async ({ page }) => {
  await select(page, 'Hello World');
  await page.keyboard.type('(' + url + '). ');
  expect((await getHTML(page)).replace(/&nbsp;|\u00a0/g, ' ')).toBe('<p>(' + anchor + '). </p>');
  await undoKey(page);
  expect(await getHTML(page)).not.toContain('<a');
  await redoKey(page);
  await page.keyboard.type('next');
  expect((await getHTML(page)).replace(/&nbsp;|\u00a0/g, ' ')).toBe('<p>(' + anchor + '). next</p>');
});

test('Enter links the URL without moving the caret back', async ({ page }) => {
  await select(page, 'Hello World');
  await page.keyboard.type(url);
  await page.keyboard.press('Enter');
  await page.keyboard.type('next');
  expect(await getHTML(page)).toBe('<p>' + anchor + '</p><p>next</p>');
});

test('pasting a URL over a label links that label without consuming the length budget', async ({ page }) => {
  await configure(page, '<p>label</p>', 5);
  await select(page, 'label');
  await paste(page, { text: url });
  expect(await getHTML(page)).toBe('<p><a href="' + url + '">label</a></p>');
  await undoKey(page);
  expect(await getHTML(page)).toBe('<p>label</p>');
});

test('paste links bare URLs and preserves code, explicit links and following typing', async ({ page }) => {
  await caret(page, 'World');
  await paste(page, { text: ' ' + url + ' and ' + url });
  await page.keyboard.type('!');
  expect(await getHTML(page)).toBe('<p>Hello World ' + anchor + ' and ' + anchor + '!</p>');
  await configure(page, '<pre>X</pre>');
  await caret(page, 'X');
  await paste(page, { text: url });
  expect(await getHTML(page)).toBe('<pre>X' + url + '</pre>');
});

test('manual removal, opt-out, unsafe links and API insertion keep literal text', async ({ page }) => {
  await configure(page, '<p>' + anchor + '</p>');
  await caret(page, url);
  await execute(page, 'removeLink');
  await page.keyboard.press('Space');
  expect(await getHTML(page)).not.toContain('<a');
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.insertText('https://example.com');
    a.setOptions({ autoLink: false });
  });
  await page.keyboard.type(' ' + url + ' ');
  await paste(page, { text: url });
  expect(await getHTML(page)).not.toContain('<a');
  await page.evaluate(() => window.harness.editors.a.setOptions({ autoLink: true }));
  await paste(page, { text: ' javascript:alert(1) data:text/html,bad https://' });
  expect(await getHTML(page)).not.toContain('<a');
});

test('plain and rich paste retain paragraph boundaries within the visible limit', async ({ page }) => {
  await configure(page, '<p>before</p>', 4);
  await select(page, 'before');
  await paste(page, { html: '<p>한👍🏽</p><p><strong>👨‍👩‍👧‍👦more</strong></p>' });
  expect(await counts(page)).toEqual(['한👍🏽\n👨‍👩‍👧‍👦', 4, 1]);
});

test('the limit tracks edits even when a grapheme spans several keystrokes', async ({ page }) => {
  await configure(page, '<p>👍</p>', 1);
  await caret(page, '👍');
  await page.keyboard.insertText('🏽');
  expect(await counts(page)).toEqual(['👍🏽', 1, 0]);
  await page.keyboard.press('Enter');
  expect(await counts(page)).toEqual(['👍🏽', 1, 0]);
  await page.evaluate(() => window.harness.editors.a.insertText('X'));
  expect(await counts(page)).toEqual(['👍🏽', 1, 0]);
});

test('links in a rich paste respect existing links, code and balanced punctuation', async ({ page }) => {
  await select(page, 'Hello World');
  await paste(page, { html: '<p><code>' + url + '</code> ' + anchor + ' https://a.test/wiki_(A).</p>' });
  expect(await getHTML(page)).toBe('<p><code>' + url + '</code> ' + anchor +
    ' <a href="https://a.test/wiki_(A)">https://a.test/wiki_(A)</a>.</p>');
});

test('auto link and formatting are independent, including when Link is absent', async ({ page }) => {
  await page.evaluate(() => window.harness.editors.a.setOptions({ inputRules: false }));
  await select(page, 'Hello World');
  await page.keyboard.type('# ' + url + ' ok');
  expect((await getHTML(page)).replace('&nbsp;', ' ')).toBe('<p># ' + anchor + ' ok</p>');
  await select(page, 'second editor', 'second editor', 'b');
  await page.keyboard.type(url + ' ok');
  expect(await getHTML(page, 'b')).toBe('<p>' + url + ' ok</p>');
});

test('a backward selection keeps its direction after clearing nested marks', async ({ page }) => {
  await setContent(page, '<p><strong><em>middle</em></strong></p>');
  await select(page, { text: 'middle', at: 5 }, { text: 'middle', at: 1 });
  await execute(page, 'clearFormatting');
  expect(await getHTML(page)).toBe('<p><strong><em>m</em></strong>iddl<strong><em>e</em></strong></p>');
  expect(await page.evaluate(() => getSelection()!.anchorOffset > getSelection()!.focusOffset)).toBe(true);
});

test('pasting a modifier at the limit can finish an emoji without consuming another character', async ({ page }) => {
  await configure(page, '<p>👍</p>', 1);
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

test('a rejected space or Enter cannot turn a partial URL into a link', async ({ page }) => {
  await configure(page, '<p>' + url + '</p>', url.length);
  await caret(page, url);
  await page.keyboard.press('Space');
  expect(await getHTML(page)).toBe('<p>' + url + '</p>');
  await page.keyboard.press('Enter');
  expect(await getHTML(page)).toBe('<p>' + url + '</p>');
});

test('a clipped URL is not linked to a different destination', async ({ page }) => {
  await configure(page, '<p>A</p>', 16);
  await caret(page, 'A');
  await paste(page, { text: url });
  expect(await getHTML(page)).toBe('<p>A' + url.slice(0, 15) + '</p>');
});

test('pasting multiple paragraphs between words budgets for the additional line breaks', async ({ page }) => {
  await configure(page, '<p>AB</p>', 7);
  await caret(page, 'A');
  await paste(page, { html: '<p>C</p><p>DEFGH</p>' });
  expect((await counts(page)).slice(0, 2)).toEqual(['A\nC\nD\nB', 7]);
});

test('another URL can be linked after moving away from a manually removed link', async ({ page }) => {
  await configure(page, '<p>' + anchor + '</p><p>https://other.test</p>');
  await caret(page, url);
  await execute(page, 'removeLink');
  await caret(page, 'https://other.test');
  await page.keyboard.press('Space');
  expect(await getHTML(page)).toContain('<a href="https://other.test">');
});

test('the same visible count holds after replacing a selection across blocks', async ({ page }) => {
  await configure(page, '<p>A👍🏽</p><p>한B</p>', 5);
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
  await configure(page, '<p>x</p>', 2);
  await caret(page, 'x');
  await execute(page, 'toggleBold');
  const saved = await page.evaluateHandle(() => window.harness.editors.a.getSelection());
  await page.keyboard.insertText('한글');
  expect(await page.evaluate(saved => window.harness.editors.a.restoreSelection(saved), saved)).toBe(true);
  await page.keyboard.insertText('한');
  expect(await getHTML(page)).toBe('<p>x<strong>한</strong></p>');
});

test('counts agree with the current text after disabling block extensions', async ({ page }) => {
  await configure(page, '<h1>one</h1><h2>two</h2>');
  await page.evaluate(() => window.harness.editors.a.setOptions({ extensions: [] }));
  const [text, count, words] = await counts(page);
  expect(count).toBe(String(text).length);
  expect(words).toBe(String(text).split(/\s+/).length);
});

test('pasting over a selection can shorten a document loaded above its limit', async ({ page }) => {
  await configure(page, '<p>ABCDEF</p>', 2);
  await select(page, 'AB');
  await paste(page, { text: 'X' });
  expect(await getHTML(page)).toBe('<p>XCDEF</p>');
});

test('manual removal applies only at the unlinked address, even when text nodes merge', async ({ page }) => {
  for (const key of ['Space', 'Enter']) {
    await configure(page, '<p>See ' + anchor + '</p>');
    await caret(page, url);
    await execute(page, 'removeLink');
    await page.keyboard.press(key);
    expect(await getHTML(page)).not.toContain('<a');
  }
  await configure(page, '<p>' + anchor + ' https://other.test</p>');
  await caret(page, url);
  await execute(page, 'removeLink');
  await caret(page, 'https://other.test');
  await page.keyboard.press('Space');
  expect(await getHTML(page)).toContain('<a href="https://other.test">');
});

test('clearing a selected URL prevents immediate relinking but removing a missing link does nothing', async ({ page }) => {
  await configure(page, '<p>See ' + anchor + '</p>');
  await select(page, url);
  await execute(page, 'clearFormatting');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  expect(await getHTML(page)).not.toContain('<a');
  await configure(page, '<p>' + url + '</p>');
  await caret(page, url);
  await execute(page, 'removeLink');
  await page.keyboard.press('Space');
  expect(await getHTML(page)).toContain(anchor);
});

test('consecutive pastes stay outside a new link but editing inside an existing link stays inside', async ({ page }) => {
  await caret(page, 'World');
  await paste(page, { text: ' ' + url });
  await paste(page, { text: ' and https://two.test' });
  expect(await getHTML(page)).toBe('<p>Hello World ' + anchor + ' and <a href="https://two.test">https://two.test</a></p>');
  await configure(page, '<p><a href="' + url + '">AB</a></p>');
  await caret(page, 'A');
  await paste(page, { text: 'C' });
  await page.keyboard.type('D');
  expect(await getHTML(page)).toBe('<p><a href="' + url + '">ACDB</a></p>');
});

test('pasting a punctuated address over a label uses the same URL boundary as typing', async ({ page }) => {
  await select(page, 'Hello World');
  await paste(page, { text: url + '.' });
  expect(await getHTML(page)).toBe('<p><a href="' + url + '">Hello World</a></p>');
});

test('undo and redo preserve explicit removal even when the caret was inside the address', async ({ page }) => {
  await configure(page, '<p>See ' + anchor + '</p>');
  await caret(page, url, 5);
  await execute(page, 'removeLink');
  await undoKey(page);
  await redoKey(page);
  await caret(page, url);
  await page.keyboard.press('Space');
  expect(await getHTML(page)).not.toContain('<a');
});

test('two copies of an address are independent after unlink and undo', async ({ page }) => {
  await configure(page, '<p>' + anchor + ' or ' + url + '</p>');
  await caret(page, url);
  await execute(page, 'removeLink');
  await page.keyboard.press('Space');
  await undoKey(page);
  await page.keyboard.press('Space');
  expect(await getHTML(page)).not.toContain('<a');
  await caret(page, 'or ' + url);
  await page.keyboard.press('Space');
  expect(await getHTML(page)).toContain(anchor);
});

test('removing several links suppresses automatic linking at each removed address', async ({ page }) => {
  for (const command of ['removeLink', 'clearFormatting']) {
    await configure(page, '<p>' + anchor + ' or ' + anchor + '</p>');
    await select(page, url, { text: url, at: 'end', nth: 1 });
    await execute(page, command);
    await caret(page, url);
    await page.keyboard.press('Space');
    expect(await getHTML(page)).not.toContain('<a');
  }
});
