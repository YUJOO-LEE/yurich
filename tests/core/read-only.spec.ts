import { test, expect } from '@playwright/test';
import { openHarness, select, caret, paste, expectHTML, settle } from '../harness/helpers';

test('a child can lock the editor on mount until the readOnly prop changes', async ({ page }) => {
  await openHarness(page, '/tests/harness/?lockOnMount');
  expect(await page.evaluate(() => window.harness.editors.a.isEditable)).toBe(false);
  await page.click('#read-only');
  await page.click('#read-only');
  await expect(page.locator('.editor-a')).toHaveAttribute('contenteditable', 'true');
});

test('setEditable overrides readOnly until the React option changes', async ({ page }) => {
  await openHarness(page, '/tests/harness/?readOnly');
  const field = page.locator('.editor-a');
  await page.evaluate(() => window.harness.editors.a.setEditable(true));
  await page.click('#toggle');
  await page.click('#toggle');
  await expect(field).toHaveAttribute('contenteditable', 'true');
  await page.click('#read-only');
  await page.click('#read-only');
  await expect(field).toHaveAttribute('contenteditable', 'false');
  await expect(field).toHaveAttribute('aria-readonly', 'true');
});

test('a toolbar mounted before the field reads the initial document without interaction', async ({ page }) => {
  await openHarness(page, '/tests/harness/?readOnly');
  await settle(page);
  expect(await page.locator('#empty').textContent()).toBe('false');
  await page.evaluate(() => window.harness.editors.a.setHTML(''));
  await expect(page.locator('#empty')).toHaveText('true');
  await expect(page.locator('.editor-a')).toHaveAttribute('data-empty');
});

for (const interruption of ['read-only mode', 'remount', 'document replacement']) {
  test(`editing recovers when ${interruption} interrupts composition without compositionend`, async ({ page }) => {
    await openHarness(page);
    await caret(page, 'World');
    await page.evaluate(() => {
      const root = window.harness.editors.a.el!;
      root.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      root.firstChild!.firstChild!.textContent += '한';
    });
    if (interruption === 'read-only mode') {
      await page.evaluate(() => window.harness.editors.a.setEditable(false));
      await page.evaluate(() => window.harness.editors.a.setEditable(true));
    } else if (interruption === 'remount') {
      await page.click('#toggle');
      await page.click('#toggle');
    } else {
      await page.evaluate(() => window.harness.editors.a.setHTML('<p>새 문서</p>', { history: false }));
    }
    const text = interruption === 'document replacement' ? '새 문서' : 'Hello World한';
    await caret(page, text);
    await page.evaluate(() => window.harness.editors.a.insertText('!'));
    expect(await page.evaluate(() => window.harness.editors.a.getText())).toBe(text + '!');
    await page.click('#undo');
    await expectHTML(page, `<p>${text}</p>`);
  });
}

test('React readOnly allows selection and loading but blocks typing, paste and editing commands', async ({ page }) => {
  await openHarness(page, '/tests/harness/?readOnly');
  const field = page.locator('.editor-a');
  await expect(field).toHaveAttribute('contenteditable', 'false');
  await expect(field).toHaveAttribute('aria-readonly', 'true');
  await select(page, 'World');
  expect(await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.change(() => { a.el!.textContent = 'changed'; });
    a.execute('toggleBold');
    a.insertHTML('<b>new</b>');
    a.insertText('new');
    a.replaceSelection('new');
    a.clearContent();
    return [a.getSelectedText(), a.isEditable];
  })).toEqual(['World', false]);
  await paste(page, { html: '<b>paste</b>' });
  await page.keyboard.type('x');
  await settle(page);
  await expectHTML(page, '<p>Hello World</p>');
  expect(await page.evaluate(() => window.harness.changes.a)).toEqual([]);
  await page.evaluate(() => window.harness.editors.a.setHTML('<p>Loaded</p>', { history: false }));
  await expectHTML(page, '<p>Loaded</p>');
  await page.click('#read-only');
  await expect(field).toHaveAttribute('contenteditable', 'true');
  await expect(field).toHaveAttribute('aria-readonly', 'false');
  await select(page, 'Loaded');
  await page.keyboard.type('edit');
  await expectHTML(page, '<p>edit</p>');
});

test('setEditable preserves content and history across rerenders and remounts', async ({ page }) => {
  await openHarness(page);
  await select(page, 'World');
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.insertText('editor');
    a.setEditable(false);
    a.history.undo();
  });
  await page.click('#toggle');
  await page.click('#toggle');
  await expect(page.locator('.editor-a')).toHaveAttribute('contenteditable', 'false');
  await expect(page.locator('#undo')).toBeDisabled();
  await expectHTML(page, '<p>Hello editor</p>');
  await page.evaluate(() => window.harness.editors.a.setEditable(true));
  await page.click('#undo');
  await expectHTML(page, '<p>Hello World</p>');
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setEditable(false);
    a.history.redo();
  });
  await expect(page.locator('#redo')).toBeDisabled();
  await expectHTML(page, '<p>Hello World</p>');
});
