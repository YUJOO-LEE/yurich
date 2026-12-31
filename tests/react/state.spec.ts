import { test, expect } from '@playwright/test';
import {
  openHarness, setContent, caret, expectHTML, getHTML, settle, newHistoryEntry,
} from '../harness/helpers';

test.beforeEach(({ page }) => openHarness(page));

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
  await expect(revision).toHaveAttribute('data-empty', 'true');
  await revision.dispatchEvent('click');
  await settle(page);
  await expect(revision).toHaveAttribute('data-empty', 'false');
  expect(Number(await revision.innerText())).toBeGreaterThan(Number(before));
  expect(await page.evaluate(() => window.harness.inlineCommits)).toBeLessThan(10);
});

test('changing a mark tag under the same extension name refreshes subscribed HTML', async ({ page }) => {
  await openHarness(page, '/tests/harness/?commandState');
  await setContent(page, '<p><mark>Apple</mark></p>');
  const status = page.locator('#empty');
  await expect(status).toHaveAttribute('data-content', '<p><mark>Apple</mark></p>');
  const changed = await page.evaluate(() => {
    const { a } = window.harness.editors;
    const before = a.revision;
    a.setOptions({ extensions: a.extensions.map(ext => ext.name === 'highlight'
      ? { ...ext, marks: [{ tag: 'span', type: 'highlight' }] } : ext) });
    return a.revision > before;
  });
  expect(changed).toBe(true);
  await expect(status).toHaveAttribute('data-content', '<p>Apple</p>');
});

test('removing a style extension updates subscribed HTML even with the same tags', async ({ page }) => {
  await openHarness(page, '/tests/harness/?commandState');
  await setContent(page, '<p style="text-align:center">Apple</p>');
  const status = page.locator('#empty');
  await expect(status).toHaveAttribute('data-content', /text-align/);
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setOptions({ extensions: a.extensions.map(ext => ext.name === 'textAlign'
      ? { ...ext, blockStyles: { 'text-align': ['left'] } } : ext) });
  });
  await expect(status).toHaveAttribute('data-content', '<p>Apple</p>');
  await page.evaluate(() => window.harness.editors.a.setOptions({ extensions: window.harness.extensions }));
  await expect(status).toHaveAttribute('data-content', /text-align/);
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setOptions({ extensions: a.extensions.filter(ext => ext.name !== 'textAlign') });
  });
  await expect(status).toHaveAttribute('data-content', '<p>Apple</p>');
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
