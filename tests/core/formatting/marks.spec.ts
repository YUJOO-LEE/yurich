import { test, expect } from '@playwright/test';
import { openHarness, setContent, select, caret, execute, expectHTML, html, settle, undoKey, redoKey } from '../../harness/helpers';

test.beforeEach(({ page }) => openHarness(page));

test('bold wraps the selected word', async ({ page }) => {
  await setContent(page, '<p>hello world</p>');
  await select(page, 'world');
  await execute(page, 'toggleBold');
  await expectHTML(page, '<p>hello <strong>world</strong></p>');
});

test('joining nested marks after removing underline preserves the selected text', async ({ page }) => {
  await setContent(page, '<p>ab<strong><em>cd</em></strong><u><strong><em>ef</em></strong></u></p>');
  await select(page, 'ef');
  await execute(page, 'toggleUnderline');
  expect(await page.evaluate(() => window.harness.editors.a.getSelectedText())).toBe('ef');
  await page.evaluate(() => window.harness.editors.a.insertText('!'));
  await expectHTML(page, '<p>ab<strong><em>cd!</em></strong></p>');
});

test('joining bold runs does not extend a partial selection into the unselected suffix', async ({ page }) => {
  await setContent(page, '<p><strong>ab</strong>cd<strong>ef</strong></p>');
  await select(page, 'b', 'cd');
  await execute(page, 'toggleBold');
  expect(await page.evaluate(() => window.harness.editors.a.getSelectedText())).toBe('bcd');
  await page.evaluate(() => window.harness.editors.a.insertText('!'));
  await expectHTML(page, '<p><strong>a!ef</strong></p>');
});

test('bold across two paragraphs wraps inside each paragraph', async ({ page }) => {
  await setContent(page, '<p>one two</p><p>three four</p>');
  await select(page, 'two', 'three');
  await execute(page, 'toggleBold');
  await expectHTML(page, '<p>one <strong>two</strong></p><p><strong>three</strong> four</p>');
});

test('bold over a partly bold selection leaves one strong', async ({ page }) => {
  await setContent(page, '<p>a<strong>b</strong>c</p>');
  await select(page, 'a', 'c');
  await execute(page, 'toggleBold');
  await expectHTML(page, '<p><strong>abc</strong></p>');
});

test('toggling a fully bold selection across paragraphs removes bold', async ({ page }) => {
  await setContent(page, '<p><strong>one</strong></p><p><strong>two</strong></p>');
  await select(page, 'one', 'two');
  await execute(page, 'toggleBold');
  await expectHTML(page, '<p>one</p><p>two</p>');
});

test('removing bold from the middle keeps it on both sides', async ({ page }) => {
  await setContent(page, '<p>a<strong>bcd</strong>e</p>');
  await select(page, { text: 'bcd', at: 1 }, { text: 'bcd', at: 2 });
  await execute(page, 'toggleBold');
  await expectHTML(page, '<p>a<strong>b</strong>c<strong>d</strong>e</p>');
});

test('removing bold keeps the other marks on the text', async ({ page }) => {
  await setContent(page, '<p><strong><em>bcd</em></strong></p>');
  await select(page, { text: 'bcd', at: 1 }, { text: 'bcd', at: 2 });
  await execute(page, 'toggleBold');
  await expectHTML(page, '<p><strong><em>b</em></strong><em>c</em><strong><em>d</em></strong></p>');
});

test('the bold toolbar sets the format for typing at a caret without editing the document', async ({ page }) => {
  await caret(page, 'Hello');
  const bold = page.locator('#toolbar-a [data-command="toggleBold"]');
  await bold.click();
  await expect(bold).toHaveAttribute('aria-pressed', 'true');
  await expectHTML(page, '<p>Hello World</p>');
  await expect(page.locator('#undo')).toBeDisabled();
  await page.keyboard.type('ABC');
  await expectHTML(page, '<p>Hello<strong>ABC</strong> World</p>');
  await undoKey(page);
  await expectHTML(page, '<p>Hello World</p>');
  await redoKey(page);
  await expectHTML(page, '<p>Hello<strong>ABC</strong> World</p>');
});

test('bold and italic can be enabled together in an empty editor', async ({ page }) => {
  await setContent(page, '');
  await page.locator('.editor-a').click();
  const mod = await page.evaluate(() => (/Mac|iPhone|iPad|iPod/.test(navigator.userAgent) ? 'Meta' : 'Control'));
  await page.keyboard.press(`${mod}+b`);
  await page.keyboard.press(`${mod}+i`);
  await expect(page.locator('#toolbar-a [data-command="toggleItalic"]')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.type('ABC');
  await expect(page.locator('.editor-a p :is(strong em, em strong)')).toHaveText('ABC');
});

test('turning bold off at a caret leaves the surrounding bold and italic intact', async ({ page }) => {
  await setContent(page, '<p><em><strong>abc</strong></em></p>');
  await caret(page, 'abc', 1);
  await execute(page, 'toggleBold');
  await expect(page.locator('#toolbar-a [data-command="toggleBold"]')).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.type('XY');
  await expectHTML(page, '<p><em><strong>a</strong>XY<strong>bc</strong></em></p>');
});

test('moving the caret clears pending italic', async ({ page }) => {
  await setContent(page, '<p>abc</p>');
  await caret(page, 'abc', 1);
  await execute(page, 'toggleItalic');
  await expectHTML(page, '<p>abc</p>');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#toolbar-a [data-command="toggleItalic"]')).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.type('X');
  await expectHTML(page, '<p>abXc</p>');
});

for (const [command, tag] of [
  ['toggleUnderline', 'u'],
  ['toggleStrikethrough', 's'],
  ['toggleCode', 'code'],
  ['toggleHighlight', 'mark'],
]) {
  test(`${command} can be turned on and off at a caret`, async ({ page }) => {
    const isActive = () => page.evaluate(name => window.harness.editors.a.isActive(name), command);
    await caret(page, 'Hello');
    await execute(page, command);
    expect(await isActive()).toBe(true);
    await expectHTML(page, '<p>Hello World</p>');
    await expect(page.locator('#undo')).toBeDisabled();

    await page.keyboard.type('ABC');
    await execute(page, command);
    expect(await isActive()).toBe(false);
    await page.keyboard.type('D');
    await expectHTML(page, `<p>Hello<${tag}>ABC</${tag}>D World</p>`);
  });
}

test('a selection ending at the start of the next paragraph does not touch it', async ({ page }) => {
  await setContent(page, '<p>one</p><p>two</p>');
  await page.evaluate(() => {
    const root = document.querySelector('.editor-a')!;
    window.getSelection()!.setBaseAndExtent(root.children[0].firstChild!, 0, root.children[1], 0);
  });
  await execute(page, 'toggleBold');
  await expectHTML(page, '<p><strong>one</strong></p><p>two</p>');
});

test('neighbouring custom marks merge like built-in ones', async ({ page }) => {
  await setContent(page, '<p>abcdef</p>');
  await select(page, { text: 'abcdef', at: 0 }, { text: 'abcdef', at: 2 });
  await execute(page, 'toggleHighlight');
  await select(page, { text: 'cdef', at: 0 }, { text: 'cdef', at: 2 });
  await execute(page, 'toggleHighlight');
  await expectHTML(page, '<p><mark>abcd</mark>ef</p>');
});

test('adjacent nested marks merge after removing empty wrappers', async ({ page }) => {
  const html = await page.evaluate(() => {
    const { a } = window.harness.editors;
    const word = '<strong><em>x</em></strong>';
    a.setHTML('<p>' + word.repeat(80) + '<em><strong></strong></em>' + word + '</p>');
    return a.getHTML();
  });
  expect(html).toBe('<p><strong><em>' + 'x'.repeat(81) + '</em></strong></p>');
});

test('a mark is active only when the whole selection has it', async ({ page }) => {
  const isBold = () => page.evaluate(() => window.harness.editors.a.isActive('toggleBold'));
  await setContent(page, '<p>a<strong>bc</strong>d</p>');
  await caret(page, 'bc', 1);
  expect(await isBold()).toBe(true);
  await select(page, 'bc');
  expect(await isBold()).toBe(true);
  await select(page, 'a', 'bc');
  expect(await isBold()).toBe(false);
});

test('link wraps the selection and rejects unsafe protocols', async ({ page }) => {
  await setContent(page, '<p>hello world</p>');
  await select(page, 'world');
  await execute(page, 'setLink', { href: 'javascript:alert(1)' });
  await expectHTML(page, '<p>hello world</p>');
  await execute(page, 'setLink', { href: 'https://example.com' });
  await expectHTML(page, '<p>hello <a href="https://example.com">world</a></p>');
});

test('link with only a caret inserts the address as the link text', async ({ page }) => {
  await setContent(page, '<p>hello</p>');
  await caret(page, 'hello');
  await execute(page, 'setLink', { href: 'https://example.com' });
  await expectHTML(page, '<p>hello<a href="https://example.com">https://example.com</a></p>');
});

test('removeLink with the caret inside removes the whole link', async ({ page }) => {
  await setContent(page, '<p>a <a href="https://example.com">link here</a> b</p>');
  await caret(page, 'link here', 3);
  await execute(page, 'removeLink');
  await settle(page);
  expect(await html(page)).toBe('<p>a link here b</p>');
});
