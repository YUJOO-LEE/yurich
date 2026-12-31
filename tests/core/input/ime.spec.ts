import { test, expect, type CDPSession, type Page } from '@playwright/test';
import { caret, execute, expectHTML, getHTML, openHarness, redoKey, select, setContent, settle, undo, undoKey } from '../../harness/helpers';

test.beforeEach(({ page }) => openHarness(page));

const compose = async (cdp: CDPSession, steps: string[], commit: string): Promise<void> => {
  for (const text of steps) {
    await cdp.send('Input.imeSetComposition', { text, selectionStart: text.length, selectionEnd: text.length });
  }
  await cdp.send('Input.insertText', { text: commit });
};

const changeCount = (page: Page) => page.evaluate(() => window.harness.changes.a.length);

test('removing callbacks while composing cancels a deferred notification', async ({ page }) => {
  const calls = await page.evaluate(async () => {
    const { a } = window.harness.editors;
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
    a.setHTML('<p>base</p>', { history: false });
    a.el!.dispatchEvent(new CompositionEvent('compositionstart'));
    await frame();
    a.setOptions({ onChange: undefined, onChangeJSON: undefined });
    a.el!.dispatchEvent(new CompositionEvent('compositionend'));
    await frame();
    const events: string[] = [];
    a.setOptions({ onChange: html => events.push(html) });
    a.getHTML();
    await frame();
    return events;
  });
  expect(calls).toEqual([]);
});

test('the placeholder follows Korean composition without publishing unfinished text', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  const field = page.locator('.editor-a');
  await page.evaluate(() => window.harness.editors.a.setHTML('', { history: false }));
  await field.click();
  await settle(page);
  const before = await changeCount(page);
  await expect(field).toHaveAttribute('data-empty');

  await cdp.send('Input.imeSetComposition', { text: 'ㅎ', selectionStart: 1, selectionEnd: 1 });
  await settle(page);
  await expect(field).not.toHaveAttribute('data-empty');
  expect(await changeCount(page)).toBe(before);

  await cdp.send('Input.imeSetComposition', { text: '', selectionStart: 0, selectionEnd: 0 });
  await expect(field).toHaveAttribute('data-empty');
  await compose(cdp, ['ㅎ', '하'], '한');
  await expect(field).not.toHaveAttribute('data-empty');
  await expect(field).toHaveText('한');
});

test('insertion, clearing and selection restoration leave Korean composition alone', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await caret(page, 'Hello');
  const saved = await page.evaluateHandle(() => window.harness.editors.a.getSelection());
  await page.keyboard.press('End');
  await cdp.send('Input.imeSetComposition', { text: 'ㅎ', selectionStart: 1, selectionEnd: 1 });
  expect(await page.evaluate(snapshot => {
    const { a } = window.harness.editors;
    a.insertText('x');
    a.insertHTML('<p>x</p>');
    a.replaceSelection('x');
    a.clearContent();
    return [a.restoreSelection(snapshot), a.getSelection()];
  }, saved)).toEqual([false, null]);
  await cdp.send('Input.insertText', { text: '한' });
  await expectHTML(page, '<p>Hello World한</p>');
});

test('a rejected document replacement preserves composition and pending formatting', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setOptions({ extensions: [...a.extensions, {
      name: 'citation',
      marks: [{ tag: 'cite', type: 'citation', attrs: {
        title() { throw new Error('Attribute validation failed'); },
      } }],
    }] });
  });
  await caret(page, 'Hello');
  await execute(page, 'toggleBold');
  await cdp.send('Input.imeSetComposition', { text: 'ㅎ', selectionStart: 1, selectionEnd: 1 });
  await expect(page.evaluate(() => {
    window.harness.editors.a.setHTML('<p><cite title="source">replacement</cite></p>');
  })).rejects.toThrow('Attribute validation failed');
  await settle(page);
  expect(await changeCount(page)).toBe(0);
  expect(await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.insertText('!');
    return [a.getSelection(), a.history.canUndo()];
  })).toEqual([null, false]);

  await cdp.send('Input.insertText', { text: '한' });
  await expectHTML(page, '<p>Hello<strong>한</strong> World</p>');
  await expect.poll(() => changeCount(page)).toBe(1);
  await undoKey(page);
  await expectHTML(page, '<p>Hello World</p>');
});

test('unmounting the editor owner during composition does not report unfinished input', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await caret(page, 'Hello');
  await cdp.send('Input.imeSetComposition', { text: 'ㅎ', selectionStart: 1, selectionEnd: 1 });
  await expectHTML(page, '<p>Helloㅎ World</p>');
  await page.evaluate(() => window.unmountHarness());
  await settle(page);
  expect(await changeCount(page)).toBe(0);
  expect(await page.evaluate(() => window.harness.jsonChanges)).toEqual([]);
});

test('Korean syllables composed by the IME land as typed and are reported once each', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await setContent(page, '<p>안녕</p>');
  await caret(page, '안녕');
  await page.waitForTimeout(50);
  const before = await changeCount(page);

  await cdp.send('Input.imeSetComposition', { text: 'ㅎ', selectionStart: 1, selectionEnd: 1 });
  await cdp.send('Input.imeSetComposition', { text: '하', selectionStart: 1, selectionEnd: 1 });
  await page.waitForTimeout(100);
  expect(await changeCount(page)).toBe(before);

  await cdp.send('Input.insertText', { text: '하' });
  await compose(cdp, ['ㅅ', '세'], '세');
  await compose(cdp, ['ㅇ', '요'], '요');

  await expectHTML(page, '<p>안녕하세요</p>');
  await expect.poll(() => changeCount(page)).toBeGreaterThan(before);
  expect(await getHTML(page)).toBe('<p>안녕하세요</p>');
});

test('composing inside a bold word keeps the text in one strong', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await setContent(page, '<p>가<strong>나다</strong>라</p>');
  await caret(page, '나다', 1);
  await compose(cdp, ['ㅁ', '마'], '마');
  await expectHTML(page, '<p>가<strong>나마다</strong>라</p>');
});

test('composing over a selection replaces it', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await setContent(page, '<p>hello world</p>');
  await select(page, 'world');
  await compose(cdp, ['ㅅ', '세', '세ㄱ', '세계'], '세계');
  await expectHTML(page, '<p>hello 세계</p>');
});

test('Korean composition replaces selected cells on commit and undo restores them', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await page.evaluate(() => {
    const { editors: { a }, Table } = window.harness;
    a.setOptions({ extensions: [Table] });
    a.setHTML('<table><tr><td>Apple</td><td>Pear</td><td>Plum</td></tr></table>', { history: false });
  });
  const original = await getHTML(page);
  await select(page, 'ple', 'Pl');
  await compose(cdp, ['ㅎ', '하'], '한');
  await expect(page.locator('.editor-a td')).toHaveText(['Ap한', '', 'um']);
  await undo(page);
  expect(await getHTML(page)).toBe(original);
});

test('Korean composition crossing either edge of a table preserves all its cells', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await page.evaluate(() => {
    const { editors: { a }, Table } = window.harness;
    a.setOptions({ extensions: [Table] });
    a.setHTML('<p>시작</p><table><tr><td>사과</td><td>포도</td></tr></table><p>오늘 날씨</p>', { history: false });
  });
  const before = await getHTML(page);
  await select(page, '과', '오늘');
  await compose(cdp, ['ㅌ', '타'], '탕');
  await expect(page.locator('.editor-a p')).toHaveText(['시작', '사탕', '', '날씨']);
  await undo(page);
  expect(await getHTML(page)).toBe(before);
  await select(page, '작', '포');
  await compose(cdp, ['ㅎ', '허'], '험');
  await expect(page.locator('.editor-a p')).toHaveText(['시험', '', '도', '오늘 날씨']);
  await undo(page);
  expect(await getHTML(page)).toBe(before);
});

test('Korean composition over a selected mention ends on commit and cancellation', async ({ page }) => {
  await openHarness(page, '/tests/harness/?suggestions');
  const cdp = await page.context().newCDPSession(page);
  const mention = '<span data-mention-id="42" contenteditable="false">@유주</span>';
  const original = '<p>x' + mention + 'y' + mention + '</p>';
  for (const committed of ['한', '']) {
    await page.evaluate(html => {
      const a = window.harness.editors.a;
      a.setHTML(html, { history: false });
      a.focus();
    }, original);
    await caret(page, 'x');
    await page.keyboard.press('Shift+ArrowRight');
    await cdp.send('Input.imeSetComposition', { text: 'ㅎ', selectionStart: 1, selectionEnd: 1 });
    if (committed) await cdp.send('Input.insertText', { text: committed });
    else await cdp.send('Input.imeSetComposition', { text: '', selectionStart: 0, selectionEnd: 0 });
    expect(await getHTML(page)).toBe('<p>x' + committed + 'y' + mention + '</p>');
    await undoKey(page);
    expect(await getHTML(page)).toBe(original);
  }
});

test('a composed syllable is undone as a whole', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await setContent(page, '<p>가</p>');
  await caret(page, '가');
  await page.waitForTimeout(350);
  await compose(cdp, ['ㄴ', '나'], '나');
  await page.waitForTimeout(350);
  await page.keyboard.press('ControlOrMeta+z');
  await expectHTML(page, '<p>가</p>');
});

test('pending bold and italic apply when Korean composition commits and undo with the syllable', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await caret(page, 'Hello');
  await execute(page, 'toggleBold');
  await execute(page, 'toggleItalic');
  const before = await changeCount(page);

  await cdp.send('Input.imeSetComposition', { text: 'ㅎ', selectionStart: 1, selectionEnd: 1 });
  await cdp.send('Input.imeSetComposition', { text: '한', selectionStart: 1, selectionEnd: 1 });
  await expectHTML(page, '<p>Hello한 World</p>');
  expect(await changeCount(page)).toBe(before);

  await cdp.send('Input.insertText', { text: '한' });
  const formatted = page.locator('.editor-a p :is(strong em, em strong)');
  await expect(formatted).toHaveText('한');
  await expect.poll(() => changeCount(page)).toBe(before + 1);
  await undoKey(page);
  await expectHTML(page, '<p>Hello World</p>');
  await redoKey(page);
  await expect(formatted).toHaveText('한');
});

test('a Korean syllable can be composed without bold inside a bold word', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  const original = '<p><strong>가다</strong></p>';
  await setContent(page, original);
  await caret(page, '가다', 1);
  await execute(page, 'toggleBold');

  await compose(cdp, ['ㄴ', '나'], '나');
  const edited = '<p><strong>가</strong>나<strong>다</strong></p>';
  await expectHTML(page, edited);
  await undoKey(page);
  await expectHTML(page, original);
  await redoKey(page);
  await expectHTML(page, edited);
});

test('Korean composition can add underline and turn off strikethrough in one undo step', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  const original = '<p><s>가다</s></p>';
  await setContent(page, original);
  await caret(page, '가다', 1);
  await execute(page, 'toggleUnderline');
  await execute(page, 'toggleStrikethrough');

  await cdp.send('Input.imeSetComposition', { text: 'ㄴ', selectionStart: 1, selectionEnd: 1 });
  await expectHTML(page, '<p><s>가ㄴ다</s></p>');
  await compose(cdp, ['나'], '나');
  const edited = '<p><s>가</s><u>나</u><s>다</s></p>';
  await expectHTML(page, edited);
  await undoKey(page);
  await expectHTML(page, original);
  await redoKey(page);
  await expectHTML(page, edited);
});

test('bold waits for composition to finish and undo restores the complete shortcut', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await select(page, 'Hello World');
  await page.keyboard.type('**');
  await cdp.send('Input.imeSetComposition', { text: '한**', selectionStart: 3, selectionEnd: 3 });
  await expect(page.locator('.editor-a')).toHaveText('**한**');
  await cdp.send('Input.insertText', { text: '한글**' });
  expect(await getHTML(page)).toBe('<p><strong>한글</strong></p>');
  await undoKey(page);
  expect(await getHTML(page)).toBe('<p>**한글**</p>');
});

test('a composition is counted at commit and never leaves a partial over-limit word', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setOptions({ maxLength: 2 });
    a.setHTML('<p>👍🏽</p>', { history: false });
  });
  await caret(page, '👍🏽');
  await compose(cdp, ['ㅎ', '하'], '한');
  expect(await getHTML(page)).toBe('<p>👍🏽한</p>');
  await compose(cdp, ['ㄱ', '그'], '글');
  expect(await getHTML(page)).toBe('<p>👍🏽한</p>');
  expect(await page.evaluate(() => window.harness.editors.a.getCharacterCount())).toBe(2);
  await undoKey(page);
  expect(await getHTML(page)).toBe('<p>👍🏽</p>');
});

test('cancelling Korean composition after disabling images preserves the previous undo step', async ({ page }) => {
  await page.route('https://media.example.test/**', route => route.fulfill({
    contentType: 'image/png', path: 'demo/public/favicon.png',
  }));
  const cdp = await page.context().newCDPSession(page);
  await page.evaluate(() => {
    const { editors: { a }, Image } = window.harness;
    a.setOptions({ extensions: [...a.extensions, Image] });
    a.setHTML('<p><img src="https://media.example.test/logo"></p><p>글</p>', { history: false });
    a.focus();
    getSelection()!.collapse(a.el!.lastChild!.firstChild, 1);
    a.insertText('자');
  });
  await cdp.send('Input.imeSetComposition', { text: 'ㅎ', selectionStart: 1, selectionEnd: 1 });
  await page.evaluate(() => window.harness.editors.a.setOptions({ extensions: window.harness.extensions }));
  await cdp.send('Input.imeSetComposition', { text: '', selectionStart: 0, selectionEnd: 0 });
  expect(await getHTML(page)).toBe('<p></p><p>글자</p>');
  await undo(page);
  expect(await getHTML(page)).toBe('<p></p><p>글</p>');
});
