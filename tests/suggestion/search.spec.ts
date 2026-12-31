import { test, expect } from '@playwright/test';
import { openSuggestions } from './fixtures';

test('async queries are cancelled on change, stale results and rejected searches cannot commit', async ({ page }) => {
  const editor = await openSuggestions(page, '&custom');
  await page.keyboard.insertText(':');
  await expect(page.getByRole('listbox')).toHaveText('Loading');
  await page.keyboard.insertText('a');
  expect(await page.evaluate(() => {
    const [first, second] = window.queries;
    second.resolve([{ label: 'new' }]);
    first.resolve([{ label: 'old' }]);
    return [first.signal.aborted, second.query];
  })).toEqual([true, 'a']);
  await expect(page.getByRole('option')).toHaveText('new');
  await page.keyboard.insertText('b');
  await page.evaluate(() => window.queries.at(-1)!.reject(new Error('offline')));
  await expect(page.getByRole('listbox')).toHaveText('Failed');
  await page.keyboard.insertText('c');
  await page.evaluate(() => window.harness.editors.a.setEditable(false));
  expect(await page.evaluate(() => window.queries.at(-1)!.signal.aborted)).toBe(true);
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(editor).toHaveText(':abc');
});

test('loading another document and moving the caret invalidate a pending selection', async ({ page }) => {
  const editor = await openSuggestions(page);
  await page.keyboard.insertText('x @');
  await expect(page.getByRole('listbox')).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await page.keyboard.insertText(':');
  await page.evaluate(() => {
    window.harness.editors.a.setHTML('<p>next</p>');
    window.queries[0].resolve([{ label: 'late' }]);
  });
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(editor).toHaveText('next');
});

test('detaching the field cancels search and remounting binds one listener', async ({ page }) => {
  const editor = await openSuggestions(page, '&custom');
  await page.keyboard.insertText(':');
  await expect(page.getByRole('listbox')).toHaveText('Loading');
  await page.locator('#toggle').click();
  await expect(editor).toHaveCount(0);
  expect(await page.evaluate(() => window.queries[0].signal.aborted)).toBe(true);
  await page.locator('#toggle').click();
  await editor.focus();
  await editor.evaluate(el => getSelection()!.collapse(el.firstChild!.firstChild!, 1));
  await page.keyboard.insertText('a');
  await expect(page.getByRole('listbox')).toHaveText('Loading');
  expect(await page.evaluate(() => window.queries.map(q => q.query))).toEqual(['', 'a']);
});

test('switching from a function to a list with the same trigger discards old responses', async ({ page }) => {
  const editor = await openSuggestions(page, '&custom');
  await page.keyboard.insertText(':');
  await expect(page.getByRole('listbox')).toHaveText('Loading');
  await page.evaluate(() => {
    const a = window.harness.editors.a;
    a.setOptions({ extensions: [window.replacement] });
    window.queries[0].resolve([{ label: 'old' }]);
  });
  await expect(page.getByRole('listbox')).toHaveCount(0);
  expect(await page.evaluate(() => window.queries[0].signal.aborted)).toBe(true);
  await page.keyboard.insertText('a');
  await expect(page.getByRole('option')).toHaveText('apple');
  await page.keyboard.press('Enter');
  await expect(editor).toHaveText('apple');
});

test('inline search survives React updates and the first space ends the query', async ({ page }) => {
  const editor = await openSuggestions(page, '&custom&inlineSearch');
  const search = async (value: string) => {
    const previous = await page.evaluate(() => window.harness.commits);
    await page.keyboard.insertText(value);
    await page.waitForFunction(n => window.harness.commits > n, previous);
  };
  await search('@John');
  expect(await page.evaluate(() => window.queries.map(q => [q.query, q.signal.aborted]))).toEqual([['John', false]]);
  await page.evaluate(() => window.queries[0].resolve([{ label: 'John Smith' }]));
  await expect(page.getByRole('option')).toHaveText('John Smith');
  await page.keyboard.press('Enter');
  await expect(editor.locator('[data-mention-id="42"]')).toHaveText('@John Smith');
  await search(' @J');
  await search(' ');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  expect(await page.evaluate(() => window.queries[1].signal.aborted)).toBe(true);
  await page.evaluate(() => window.queries[1].resolve([{ label: 'late' }]));
  await search('foo');
  expect(await page.evaluate(() => window.queries.length)).toBe(2);
  await search(' :');
  await expect(page.getByRole('option')).toHaveText('Wave');
  await page.keyboard.press('Enter');
  expect((await editor.textContent())!.replaceAll('\u00a0', ' ')).toBe('@John Smith @J foo 👋');
});

test('remounting only the suggestion list cancels a request and keeps the draft', async ({ page }) => {
  const editor = await openSuggestions(page, '&inlineSearch');
  await page.keyboard.insertText('Hello @John');
  await page.waitForFunction(() => window.queries.length === 1);
  await page.locator('#reset-list').evaluate(button => (button as HTMLButtonElement).click());
  await page.waitForFunction(() => window.queries[0].signal.aborted);
  await page.evaluate(() => window.queries[0].resolve([{ label: 'old' }]));
  await expect(editor).toBeFocused();
  await expect(editor).toHaveText('Hello @John');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await page.keyboard.insertText('n');
  await page.evaluate(() => window.queries[1].resolve([{ label: 'Johnny' }]));
  await expect(page.getByRole('option')).toHaveText('Johnny');
});
