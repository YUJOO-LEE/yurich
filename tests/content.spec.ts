import { test, expect, type Page } from '@playwright/test';
import { openHarness, setContent, caret, expectHTML, getHTML, settle, newHistoryEntry, undoKey } from './helpers';

test.beforeEach(({ page }) => openHarness(page));

const setHTML = async (page: Page, html: string, options?: { history?: boolean }) => {
  await page.evaluate(([value, opts]) => {
    window.harness.editors.a.setHTML(value as string, opts as { history?: boolean } | undefined);
  }, [html, options] as const);
  await settle(page);
};

const canUndo = (page: Page) => page.evaluate(() => window.harness.editors.a.history.canUndo());

test('the editor mounts, replaces HTML, and lifts quotes with Chrome 85 DOM APIs', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const entry = '/src/core/editor.ts';
    const { createEditor } = await import(entry) as typeof import('../src/core/editor');
    const extensionsEntry = '/src/extensions/blocks.ts';
    const { Blockquote } = await import(extensionsEntry) as typeof import('../src/extensions/blocks');
    const host = document.body.appendChild(document.createElement('div'));
    const editor = createEditor({ extensions: [Blockquote], initialValue: '<p>initial</p>' });
    const modernAPIs = [
      [Element.prototype, 'replaceChildren'], [Array.prototype, 'at'],
      [Document, 'parseHTML'], [Element.prototype, 'setHTML'],
    ] as const;
    const descriptors = modernAPIs.map(([target, key]) => Object.getOwnPropertyDescriptor(target, key));
    for (const [target, key] of modernAPIs) Reflect.deleteProperty(target, key);
    try {
      editor.mount(host);
      const initial = editor.getHTML();
      editor.setHTML('<p>replacement</p>');
      const replacement = editor.getHTML();
      editor.history.undo();
      const restored = editor.getHTML();
      editor.setHTML('<blockquote><p>quoted</p><p>kept</p></blockquote>');
      const first = host.querySelector('blockquote p');
      window.getSelection()!.collapse(first, 0);
      editor.execute('toggleBlockquote');
      return { initial, replacement, restored, lifted: editor.getHTML() };
    } finally {
      modernAPIs.forEach(([target, key], index) => {
        const descriptor = descriptors[index];
        if (descriptor) Object.defineProperty(target, key, descriptor);
      });
      editor.unmount();
      editor.destroy();
      host.remove();
    }
  });

  expect(result).toEqual({
    initial: '<p>initial</p>',
    replacement: '<p>replacement</p>',
    restored: '<p>initial</p>',
    lifted: '<p>quoted</p><blockquote><p>kept</p></blockquote>',
  });
});

test('setHTML replaces the document as one undo step', async ({ page }) => {
  await setContent(page, '<p>old</p>');
  await newHistoryEntry(page);
  await setHTML(page, '<h1>New</h1><p>body</p>');
  await expectHTML(page, '<h1>New</h1><p>body</p>');

  await caret(page, 'body');
  await undoKey(page);
  await expectHTML(page, '<p>old</p>');
});

test('setHTML with history off starts a fresh history', async ({ page }) => {
  await setContent(page, '<p>old</p>');
  await newHistoryEntry(page);
  await setHTML(page, '<p>loaded</p>', { history: false });
  await expectHTML(page, '<p>loaded</p>');
  expect(await canUndo(page)).toBe(false);
  await expect(page.locator('#undo')).toBeDisabled();
});

test('a rejected document replacement preserves the pending typing format', async ({ page }) => {
  await setHTML(page, '<p>hello</p>', { history: false });
  await page.evaluate(() => {
    const editor = window.harness.editors.a;
    editor.setOptions({ extensions: [...editor.extensions, {
      name: 'citation',
      marks: [{ tag: 'cite', type: 'citation', attrs: {
        title() { throw new Error('Attribute validation failed'); },
      } }],
    }] });
  });
  await caret(page, 'hello');

  const result = await page.evaluate(() => {
    const editor = window.harness.editors.a;
    const { canUndo } = editor.history;
    editor.execute('toggleBold');
    return [true, false].map(history => {
      try {
        editor.setHTML('<p><cite title="source">replacement</cite></p>', { history });
        throw new Error('Expected the replacement to fail');
      } catch (error) {
        if (!(error instanceof Error) || error.message !== 'Attribute validation failed') throw error;
      }
      return { html: editor.getHTML(), bold: editor.isMarkActive('strong'), canUndo: canUndo() };
    });
  });

  expect(result).toEqual(Array(2).fill({ html: '<p>hello</p>', bold: true, canUndo: false }));
  await page.keyboard.type('!');
  await expectHTML(page, '<p>hello<strong>!</strong></p>');
});

test('setHTML goes through the sanitizer and the document rules', async ({ page }) => {
  await setHTML(page, 'loose <b>text</b><img src=x onerror="window.__xss=1"><script>window.__xss=2</script>');
  await page.waitForTimeout(100);
  await expectHTML(page, '<p>loose <strong>text</strong></p>');
  expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
});

test('setHTML reports the change once', async ({ page }) => {
  await page.waitForTimeout(50);
  const before = await page.evaluate(() => window.harness.changes.a.length);
  await setHTML(page, '<p>reported</p>', { history: false });
  await expect.poll(() => page.evaluate(() => window.harness.changes.a.length)).toBe(before + 1);
  expect(await page.evaluate(() => window.harness.changes.a.at(-1))).toBe('<p>reported</p>');
});

test('setHTML works while the editable area is unmounted', async ({ page }) => {
  await page.click('#toggle');
  await expect(page.locator('.editor-a')).toHaveCount(0);
  await setHTML(page, '<p>while hidden</p>');
  expect(await getHTML(page)).toBe('<p>while hidden</p>');
  await page.click('#toggle');
  await expectHTML(page, '<p>while hidden</p>');
});
