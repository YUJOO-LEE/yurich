import { expect, test } from '@playwright/test';
import { caret, getHTML, openHarness, paste, redoKey, select, setContent, undoKey } from '../../harness/helpers';

test.beforeEach(({ page }) => openHarness(page));

for (const [marker, expected] of [
  ['#', '<h1>Title</h1>'],
  ['##', '<h2>Title</h2>'],
  ['-', '<ul><li>Title</li></ul>'],
  ['1.', '<ol><li>Title</li></ol>'],
  ['>', '<blockquote>Title</blockquote>'],
]) {
  test(`typing ${marker} and a space converts the paragraph as one undo step`, async ({ page }) => {
    await select(page, 'Hello World');
    await page.keyboard.type(marker + ' ');
    await undoKey(page);
    expect((await getHTML(page)).replace(/&nbsp;|\u00a0/g, ' ')).toBe(`<p>${marker === '>' ? '&gt;' : marker} </p>`);
    await redoKey(page);
    await page.keyboard.type('Title');
    expect(await getHTML(page)).toBe(expected);
  });
}

test('bold leaves the caret outside the mark and preserves adjacent text', async ({ page }) => {
  await caret(page, 'Hello');
  await page.keyboard.type('**bold words**');
  expect(await getHTML(page)).toBe('<p>Hello<strong>bold words</strong> World</p>');
  await undoKey(page);
  expect(await getHTML(page)).toBe('<p>Hello**bold words** World</p>');
  await redoKey(page);
  await page.keyboard.type('!');
  expect(await getHTML(page)).toBe('<p>Hello<strong>bold words</strong>! World</p>');
});

test('a bold shortcut at the end does not extend to the next word', async ({ page }) => {
  await select(page, 'Hello World');
  await page.keyboard.type('**bold**!');
  expect(await getHTML(page)).toBe('<p><strong>bold</strong>!</p>');
});

test('a shortcut at the start keeps the following text and block style', async ({ page }) => {
  await setContent(page, '<p style="text-align: center;">Topic</p>');
  await caret(page, 'Topic', 0);
  await page.keyboard.type('## A');
  expect(await getHTML(page)).toBe('<h2 style="text-align: center">ATopic</h2>');
});

test('only enabled formats apply and only to typed shortcuts', async ({ page }) => {
  await page.evaluate(() => {
    const { editors, extensions } = window.harness;
    editors.a.setOptions({ extensions: extensions.filter(ext => ['bold', 'heading'].includes(ext.name)) });
  });
  await select(page, 'Hello World');
  await page.keyboard.type('- **one**');
  expect(await getHTML(page)).toBe('<p>- <strong>one</strong></p>');
  await select(page, '- ', 'one');
  await paste(page, { text: '# **two**' });
  await page.evaluate(() => window.harness.editors.a.insertText('**three**'));
  expect(await getHTML(page)).toBe('<p># **two****three**</p>');
});

test('disabling rules preserves manual commands', async ({ page }) => {
  await page.evaluate(() => window.harness.editors.a.setOptions({ inputRules: false }));
  await select(page, 'Hello World');
  await page.keyboard.type('# **text**');
  expect(await getHTML(page)).toBe('<p># **text**</p>');
  await page.evaluate(() => window.harness.editors.a.execute('setHeading', 1));
  expect(await getHTML(page)).toBe('<h1># **text**</h1>');
});

test('code, incomplete delimiters and non-leading markers stay literal', async ({ page }) => {
  await setContent(page, '<pre>code</pre><p>body</p>');
  await caret(page, 'code');
  await page.keyboard.type('**test**');
  await caret(page, 'body');
  await page.keyboard.type('# ** bad**');
  expect(await getHTML(page)).toBe('<pre>code**test**</pre><p>body# ** bad**</p>');
});

test('undoing the next edit leaves the caret ready for plain text', async ({ page }) => {
  await select(page, 'Hello World');
  await page.keyboard.type('**bold**!');
  await undoKey(page);
  await page.keyboard.type('?');
  expect(await getHTML(page)).toBe('<p><strong>bold</strong>?</p>');
});

test('a blank editor accepts shortcuts and preserves the following paragraph', async ({ page }) => {
  await page.evaluate(() => window.harness.editors.a.setHTML('', { history: false }));
  await page.locator('.editor-a').click();
  await page.keyboard.type('# First');
  expect(await getHTML(page)).toBe('<h1>First</h1>');
  await setContent(page, '<ul><li>One</li></ul><p>Two</p><p>Three</p>');
  await caret(page, 'Two', 0);
  await page.keyboard.type('- A');
  expect(await getHTML(page)).toBe('<ul><li>One</li><li>ATwo</li></ul><p>Three</p>');
  await setContent(page, '<ol><li>One</li></ol><p>Two</p><p>Three</p>');
  await select(page, 'Two');
  await page.keyboard.type('1. Second');
  expect(await getHTML(page)).toBe('<ol><li>One</li><li>Second</li></ol><p>Three</p>');
});

test('unregistered shortcuts stay literal even when another extension uses the tag', async ({ page }) => {
  await page.evaluate(() => {
    window.harness.editors.a.setOptions({
      extensions: [{ name: 'title', blocks: [{ tag: 'h1', type: 'title' }] }],
    });
  });
  await select(page, 'Hello World');
  await page.keyboard.type('# **text**');
  expect(await getHTML(page)).toBe('<p># **text**</p>');
});

test('read-only mode ignores input and composition notifications', async ({ page }) => {
  await setContent(page, '<p>**literal**</p>');
  await caret(page, 'literal**');
  const value = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setEditable(false);
    a.el!.dispatchEvent(new InputEvent('input', { data: '*', inputType: 'insertText' }));
    a.el!.dispatchEvent(new CompositionEvent('compositionstart'));
    a.el!.dispatchEvent(new CompositionEvent('compositionend', { data: '*' }));
    return a.getHTML();
  });
  expect(value).toBe('<p>**literal**</p>');
});

test('consecutive bold shortcuts merge and leave the next character plain', async ({ page }) => {
  await select(page, 'Hello World');
  await page.keyboard.type('**one****two**!');
  expect(await getHTML(page)).toBe('<p><strong>onetwo</strong>!</p>');
});

test('the caret stays outside bold after a Korean word and continues in italic', async ({ page }) => {
  await setContent(page, '<p><em>word</em></p>');
  await select(page, 'word');
  await page.keyboard.insertText('**강조**');
  await page.keyboard.type('!');
  expect(await getHTML(page)).toBe('<p><em><strong>강조</strong>!</em></p>');
});

test('a rejected keystroke cannot apply a shortcut to the restored text', async ({ page }) => {
  for (const value of ['**word**', '# ']) {
    await page.evaluate(value => {
      const { a } = window.harness.editors;
      a.setOptions({ maxLength: value.length });
      a.setHTML('<p>' + value + '</p>', { history: false });
    }, value);
    await caret(page, value);
    await page.keyboard.type(value.slice(-1));
    expect(await getHTML(page)).toBe('<p>' + value + '</p>');
    expect(await page.evaluate(() => window.harness.editors.a.history.canUndo())).toBe(false);
  }
});

test('undoing a command after a shortcut restores the pending typing format', async ({ page }) => {
  await select(page, 'Hello World');
  await page.keyboard.type('**word**');
  await page.evaluate(() => window.harness.editors.a.execute('setHeading', 1));
  await undoKey(page);
  await page.keyboard.type('?');
  expect(await getHTML(page)).toBe('<p><strong>word</strong>?</p>');
});

test('Enter after a shortcut starts the next paragraph without bold', async ({ page }) => {
  await select(page, 'Hello World');
  await page.keyboard.type('**word**');
  await page.keyboard.press('Enter');
  await page.keyboard.type('?');
  expect(await getHTML(page)).toBe('<p><strong>word</strong></p><p>?</p>');
});

test('an inline extension recreated on render does not reset a pending mark', async ({ page }) => {
  await select(page, 'Hello World');
  await page.keyboard.type('**word**');
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setOptions({ extensions: [...a.extensions, { name: 'app' }] });
  });
  await page.keyboard.type('!');
  expect(await getHTML(page)).toBe('<p><strong>word</strong>!</p>');
});

test('paste immediately after a bold shortcut continues in plain text', async ({ page }) => {
  await select(page, 'Hello World');
  await page.keyboard.type('**word**');
  await paste(page, { text: 'plain' });
  expect(await getHTML(page)).toBe('<p><strong>word</strong>plain</p>');
});

test('paste stays plain between a bold shortcut and an existing bold run', async ({ page }) => {
  await setContent(page, '<p>Foo<strong>xx</strong></p>');
  await caret(page, 'Foo');
  await page.keyboard.type('**word**');
  await paste(page, { text: '!' });
  await page.keyboard.type('?');
  expect(await getHTML(page)).toBe('<p>Foo<strong>word</strong>!?<strong>xx</strong></p>');
});
