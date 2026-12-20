import { test } from '@playwright/test';
import { openHarness, setContent, select, caret, execute, expectHTML } from './helpers';

test.beforeEach(({ page }) => openHarness(page));

test('selected paragraphs become one list', async ({ page }) => {
  await setContent(page, '<p>one</p><p>two</p><p>three</p>');
  await select(page, 'one', 'two');
  await execute(page, 'toggleUnorderedList');
  await expectHTML(page, '<ul><li>one</li><li>two</li></ul><p>three</p>');
});

test('toggling the list off affects only the selected item', async ({ page }) => {
  await setContent(page, '<ul><li>one</li><li>two</li><li>three</li></ul>');
  await caret(page, 'two');
  await execute(page, 'toggleUnorderedList');
  await expectHTML(page, '<ul><li>one</li></ul><p>two</p><ul><li>three</li></ul>');
});

test('toggling the list off with every item selected removes the list', async ({ page }) => {
  await setContent(page, '<ul>\n<li>one</li>\n<li>two</li>\n</ul>');
  await select(page, 'one', 'two');
  await execute(page, 'toggleUnorderedList');
  await expectHTML(page, '<p>one</p><p>two</p>');
});

test('a selection extending to an outer sibling lifts each nested item only once', async ({ page }) => {
  await setContent(page, '<ul><li>parent<ul><li>one</li><li>two</li></ul></li><li>beta</li></ul>');
  await select(page, 'one', 'beta');
  await execute(page, 'toggleUnorderedList');
  await expectHTML(page, '<ul><li>parent</li><li>one</li><li>two</li></ul><p>beta</p>');
});

test('emptying the middle list merges its adjacent lists', async ({ page }) => {
  await setContent(page, '<ul><li>first</li></ul><ol><li>remove</li></ol><ul><li>last</li></ul>');
  await page.evaluate(() => {
    const editor = window.harness.editors.a;
    editor.change(() => editor.el!.querySelector('ol li')!.remove());
  });
  await expectHTML(page, '<ul><li>first</li><li>last</li></ul>');
});

test('toggling several nested items outdents them together and keeps the remaining inner items in order', async ({ page }) => {
  await setContent(page, '<ul><li>parent<ol><li>alpha</li><li>beta</li><li>gamma</li><li>delta</li></ol>tail</li><li>sibling</li></ul>');
  await select(page, 'alpha', 'gamma');
  await execute(page, 'toggleOrderedList');
  await expectHTML(page, '<ul><li>parent</li><li>alpha</li><li>beta</li><li>gamma<ol><li>delta</li></ol>tail</li><li>sibling</li></ul>');
});

test('a paragraph and list items selected together become one list', async ({ page }) => {
  await setContent(page, '<p>para</p><ul><li>one</li><li>two</li></ul>');
  await select(page, 'para', 'two');
  await execute(page, 'toggleOrderedList');
  await expectHTML(page, '<ol><li>para</li><li>one</li><li>two</li></ol>');
});

test('switching the list type affects only the selected item', async ({ page }) => {
  await setContent(page, '<ul><li>one</li><li>two</li><li>three</li></ul>');
  await caret(page, 'two');
  await execute(page, 'toggleOrderedList');
  await expectHTML(page, '<ul><li>one</li></ul><ol><li>two</li></ol><ul><li>three</li></ul>');
});

test('switching the list type with every item selected converts the list', async ({ page }) => {
  await setContent(page, '<ul><li>one</li><li>two</li></ul>');
  await select(page, 'one', 'two');
  await execute(page, 'toggleOrderedList');
  await expectHTML(page, '<ol><li>one</li><li>two</li></ol>');
});
