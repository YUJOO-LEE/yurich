import { expect, test, type Page } from '@playwright/test';
import type { MarkdownEditorInstance } from '../src';
import { caret, execute, expectHTML, getHTML, openHarness, paste, undoKey } from './helpers';

test.skip(({ browserName }) => browserName !== 'chromium', 'Exercises Chromium Trusted Types enforcement');

const openWithTrustedTypes = async (page: Page, policies = "'none'") => {
  await page.route('**/tests/harness/?markdown', async route => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: {
        ...response.headers(),
        'content-security-policy': `require-trusted-types-for 'script'; trusted-types ${policies}`,
      },
    });
  });
  await openHarness(page, '/tests/harness/?markdown');
};

test('HTML replacement, rich paste, and history work without a Trusted Types policy', async ({ page }) => {
  await openWithTrustedTypes(page);
  await expect(page.locator('.editor-a')).toHaveText('Hello World');
  const source = '<p style="text-align: center"><strong>Hi</strong> <cite data-id="42">Jo</cite></p>';
  await page.evaluate(html => window.harness.editors.a.setHTML(html), source);
  expect(await getHTML(page)).toBe(source);

  await caret(page, 'Jo');
  await paste(page, { html: ' <em>there</em>', text: ' there' });
  await expect(page.locator('.editor-a em')).toHaveText('there');
  const pasted = await getHTML(page);
  await page.evaluate(() => window.harness.editors.a.history.undo());
  expect(await getHTML(page)).toBe(source);
  await page.evaluate(() => window.harness.editors.a.history.redo());
  expect(await getHTML(page)).toBe(pasted);
});

test('undo remaps the selection when the restored markup changes', async ({ page }) => {
  await openWithTrustedTypes(page);
  await page.evaluate(() => {
    window.harness.editors.a.setHTML('<p>a<br><strong>bb</strong>cc</p>', { history: false });
  });
  await caret(page, 'bb', 'start');
  await execute(page, 'setHeading', 2);
  await page.evaluate(() => {
    const editor = window.harness.editors.a;
    editor.setOptions({ extensions: editor.extensions.filter(ext => ext.name !== 'bold') });
  });
  await undoKey(page);
  await page.keyboard.type('X');
  await expectHTML(page, '<p>a<br>Xbbcc</p>');
});

test('Markdown decodes character references as text', async ({ page }) => {
  await openWithTrustedTypes(page);
  await page.evaluate(() => {
    const editor = window.harness.editors.a as MarkdownEditorInstance;
    editor.setMarkdown('&copy; &lt;example&gt; &#x1F44B; &NotEqualTilde;');
  });
  expect(await getHTML(page)).toBe('<p>© &lt;example&gt; 👋 ≂̸</p>');
});

test('HTML input still honors the application default policy', async ({ page }) => {
  await page.addInitScript(() => {
    const context: typeof globalThis & { trustedTypes?: {
      createPolicy(name: string, rules: { createHTML(input: string): string }): void;
    } } = globalThis;
    context.trustedTypes?.createPolicy('default', {
      createHTML: input => input === '<p>Hello World</p>' ? '<p>Approved</p>' : '',
    });
  });
  await openWithTrustedTypes(page, 'default');
  await expect(page.locator('.editor-a')).toHaveText('Approved');
  await page.evaluate(() => window.harness.editors.a.setHTML('<p>Rejected</p>'));
  expect(await getHTML(page)).toBe('');
});
