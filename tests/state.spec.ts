import { test, expect } from '@playwright/test';
import {
  openHarness, setContent, select, caret, expectHTML, getHTML, html, settle, newHistoryEntry,
} from './helpers';

test.beforeEach(({ page }) => openHarness(page));

const button = (command: string, toolbar = 'a') => `#toolbar-${toolbar} [data-command="${command}"]`;

test('a stable selector reads the new editor at the same revision', async ({ page }) => {
  await openHarness(page, '/tests/harness/?switchEditor');
  const switcher = page.locator('#switch-editor');
  await expect(switcher).toHaveText('Hello World');
  await switcher.dispatchEvent('click');
  await expect(switcher).toHaveText('second editor');
});

test('a revision subscription settles when its owner creates an inline extension', async ({ page }) => {
  await openHarness(page, '/tests/harness/?inlineExtension');
  await settle(page);
  const revision = page.locator('#inline-revision');
  const before = await revision.innerText();
  await revision.dispatchEvent('click');
  await settle(page);
  expect(Number(await revision.innerText())).toBeGreaterThan(Number(before));
  expect(await page.evaluate(() => window.harness.inlineCommits)).toBeLessThan(10);
});

test('toolbar state follows the caret and clears when the selection leaves', async ({ page }) => {
  await setContent(page, '<p>a<strong>bold</strong></p>');
  await caret(page, 'bold', 2);
  await expect(page.locator(button('toggleBold'))).toHaveAttribute('aria-pressed', 'true');
  await caret(page, 'a');
  await expect(page.locator(button('toggleBold'))).toHaveAttribute('aria-pressed', 'false');
  await caret(page, 'bold', 2);
  await page.click('#outside');
  await expect(page.locator(button('toggleBold'))).toHaveAttribute('aria-pressed', 'false');
});

for (const reason of ['unmounting the field', 'removing the extension']) {
  test(`toolbar state clears after ${reason} without a selection change`, async ({ page }) => {
    const bold = page.locator(button('toggleBold'));
    await setContent(page, '<p><strong>bold</strong></p>');
    await select(page, 'bold');
    await expect(bold).toHaveAttribute('aria-pressed', 'true');

    if (reason === 'unmounting the field') {
      await page.locator('#toggle').dispatchEvent('click');
      await expect(page.locator('.editor-a')).toHaveCount(0);
    } else {
      await page.evaluate(() => window.harness.editors.a.setOptions({ extensions: [] }));
    }
    await expect(bold).toHaveAttribute('aria-pressed', 'false');
  });
}

test('clicking a toolbar button applies the command to the kept selection', async ({ page }) => {
  await setContent(page, '<p>hello world</p>');
  await select(page, 'world');
  await page.click(button('toggleBold'));
  await expectHTML(page, '<p>hello <strong>world</strong></p>');
  await expect(page.locator(button('toggleBold'))).toHaveAttribute('aria-pressed', 'true');
});

test('a toolbar button focuses on first use while direct commands leave other fields alone', async ({ page }) => {
  const heading = page.locator(button('setHeading:2'));
  await page.locator('#outside').click();
  await page.evaluate(() => window.harness.editors.a.execute('setHeading', 2));
  await expect(page.locator('.editor-a')).not.toBeFocused();
  await expectHTML(page, '<p>Hello World</p>');
  await heading.press('Enter');
  await expect(page.locator('.editor-a')).toBeFocused();
  await expectHTML(page, '<h2>Hello World</h2>');
  await expect(heading).toHaveAttribute('aria-pressed', 'true');
});

test('toolbar buttons track read-only mode and the mounted field', async ({ page }) => {
  const heading = page.locator(button('setHeading:2'));
  await expect(heading).toBeEnabled();
  await page.click('#read-only');
  await expect(heading).toBeDisabled();
  await page.click('#read-only');
  await expect(heading).toBeEnabled();
  await page.click('#toggle');
  await expect(heading).toBeDisabled();
  await page.click('#toggle');
  await heading.click();
  await expectHTML(page, '<h2>Hello World</h2>');
});

test('a focus listener can lock the editor before the toolbar runs a command', async ({ page }) => {
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.el!.addEventListener('focus', () => a.setEditable(false), { once: true });
  });
  const heading = page.locator(button('setHeading:2'));
  await heading.click();
  await expect(heading).toBeDisabled();
  await expectHTML(page, '<p>Hello World</p>');
});

test('typing does not re-render the component that owns the editor', async ({ page }) => {
  await setContent(page, '<p>abc</p>');
  await caret(page, 'abc');
  await settle(page);
  const before = await page.evaluate(() => window.harness.commits);
  await page.keyboard.type('hello');
  await page.keyboard.press('ArrowLeft');
  await settle(page);
  expect(await page.evaluate(() => window.harness.commits)).toBe(before);
});

test('a command without a selection in the editor reports no change', async ({ page }) => {
  await setContent(page, '<p>abc</p>');
  await page.waitForTimeout(50);
  await page.evaluate(() => window.getSelection()!.removeAllRanges());
  const before = await page.evaluate(() => window.harness.changes.a.length);
  await page.evaluate(() => window.harness.editors.a.execute('toggleBold'));
  await page.waitForTimeout(100);
  expect(await page.evaluate(() => window.harness.changes.a.length)).toBe(before);
});

test('one editor never edits another', async ({ page }) => {
  await select(page, 'second', 'second', 'b');
  await page.click(button('toggleBold', 'a'));
  await expect(page.locator('.editor-a')).toBeFocused();
  await settle(page);
  expect(await html(page, 'b')).toBe('<p>second editor</p>');
  expect(await html(page, 'a')).toBe('<p>Hello World</p>');
  await page.click(button('toggleBold', 'b'));
  await expectHTML(page, '<p><strong>second</strong> editor</p>', 'b');
});

test('moving focus to a toolbar by keyboard keeps the range and discards stale selections', async ({ page }) => {
  const bold = page.locator(button('toggleBold'));
  await select(page, 'World');
  await bold.press('Space');
  await expectHTML(page, '<p>Hello <strong>World</strong></p>');
  await bold.focus();
  await page.evaluate(() => window.harness.editors.a.setHTML('<p>New article</p>'));
  await bold.press('Enter');
  await expectHTML(page, '<p>New article</p>');
  await expect(page.locator('.editor-a')).toBeFocused();
});

test('the document survives unmounting the editable area', async ({ page }) => {
  await setContent(page, '<p>abc</p>');
  await caret(page, 'abc');
  await newHistoryEntry(page);
  await page.keyboard.type('X');
  await newHistoryEntry(page);

  await page.click('#toggle');
  await expect(page.locator('.editor-a')).toHaveCount(0);
  expect(await getHTML(page)).toBe('<p>abcX</p>');

  await page.click('#undo');
  expect(await getHTML(page)).toBe('<p>abc</p>');

  await page.click('#toggle');
  await expectHTML(page, '<p>abc</p>');
});

test('nothing is reported while an IME composition is in progress', async ({ page }) => {
  await setContent(page, '<p>안녕</p>');
  await caret(page, '안녕');
  await page.waitForTimeout(50);
  const count = () => page.evaluate(() => window.harness.changes.a.length);
  const before = await count();

  await page.evaluate(() => {
    document.querySelector('.editor-a')!.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    document.execCommand('insertText', false, '하');
  });
  await page.waitForTimeout(100);
  expect(await count()).toBe(before);

  await page.evaluate(() => {
    document.querySelector('.editor-a')!.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '하' }));
  });
  await expect.poll(count).toBe(before + 1);
  expect(await getHTML(page)).toBe('<p>안녕하</p>');
});

test('a pending change waits for composition and reports only the committed document', async ({ page }) => {
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setHTML('<p>안녕</p>', { history: false });
    const root = a.el!;
    root.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    root.firstChild!.firstChild!.textContent = '안녕ㅎ';
  });
  await settle(page);
  expect(await page.evaluate(() => window.harness.changes.a)).toEqual([]);
  expect(await page.evaluate(() => window.harness.jsonChanges)).toEqual([]);

  await page.evaluate(() => {
    const root = window.harness.editors.a.el!;
    root.firstChild!.firstChild!.textContent = '안녕하';
    root.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '하' }));
  });
  await settle(page);
  expect(await page.evaluate(() => window.harness.changes.a)).toEqual(['<p>안녕하</p>']);
  expect(await page.evaluate(() => window.harness.jsonChanges)).toEqual([
    await page.evaluate(() => window.harness.editors.a.getJSON()),
  ]);
});

// Emulated WebKit does not deliver this tap to the toolbar button.
test('tapping a toolbar button applies the command to the kept selection', { tag: '@mobile-chrome' }, async ({ page }) => {
  await setContent(page, '<p>hello world</p>');
  await select(page, 'world');
  await page.tap(button('toggleBold'));
  await expectHTML(page, '<p>hello <strong>world</strong></p>');
});
