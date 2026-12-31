import { expect, test } from '@playwright/test';
import { caret, execute, expectHTML, openHarness, select, setContent, undo } from '../../harness/helpers';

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

test('changing a selected parent and child keeps the child nested for text and item selections', async ({ page }) => {
  const before = '<ol><li>채소</li><li>과일<ul><li>사과</li></ul></li><li>곡물</li></ol>';
  const after = '<ol><li>채소</li></ol><ul><li>과일<ul><li>사과</li></ul></li></ul><ol><li>곡물</li></ol>';
  await setContent(page, before);
  for (const mode of ['forward', 'backward', 'item', 'contents']) {
    const result = await page.evaluate(mode => {
      const editor = window.harness.editors.a;
      const list = editor.el!.querySelector('ol')!;
      const parent = list.children[1];
      const label = parent.firstChild!;
      const child = parent.querySelector('li')!.firstChild!;
      const selection = getSelection()!;
      if (mode === 'item') selection.setBaseAndExtent(list, 1, list, 2);
      else if (mode === 'contents') selection.selectAllChildren(parent);
      else if (mode === 'backward') selection.setBaseAndExtent(child, 2, label, 0);
      else selection.setBaseAndExtent(label, 0, child, 2);
      const ordered = editor.isListActive('ol');
      const unordered = editor.isListActive('ul');
      editor.toggleList('ul');
      return [ordered, unordered, editor.getHTML(), editor.getSelectedText(), editor.isListActive('ul')];
    }, mode);
    expect(result, mode).toEqual([true, false, after, '과일\n사과', true]);
    await undo(page);
    await expectHTML(page, before);
  }
});

test('changing only a nested row keeps its parent intact', async ({ page }) => {
  await setContent(page, '<ol><li>과일<ul><li>사과</li><li>배</li></ul></li></ol>');
  await select(page, '사과');
  await execute(page, 'toggleOrderedList');
  await expectHTML(page, '<ol><li>과일<ol><li>사과</li></ol><ul><li>배</li></ul></li></ol>');
});

test('list conversion includes the final selected parent even if its children are outside the range', async ({ page }) => {
  await setContent(page, '<ul><li>과일<ul><li>사과</li></ul></li><li>채소<ul><li>오이</li></ul></li></ul>');
  await select(page, '과일', '채소');
  await execute(page, 'toggleOrderedList');
  await expectHTML(page, '<ol><li>과일<ul><li>사과</li></ul></li><li>채소<ul><li>오이</li></ul></li></ol>');
});

test('switching a selected child list keeps both boundaries inside the child rows', async ({ page }) => {
  await setContent(page, '<ol><li>과일<ul><li>사과</li><li>포도</li></ul></li></ol>');
  const text = await page.evaluate(() => {
    const editor = window.harness.editors.a;
    const parent = editor.el!.querySelector('li')!;
    getSelection()!.setBaseAndExtent(parent, 2, parent, 1);
    const before = editor.getSelectedText();
    editor.toggleList('ol');
    return [before, editor.getSelectedText()];
  });
  expect(text).toEqual(['사과\n포도', '사과\n포도']);
  await expectHTML(page, '<ol><li>과일<ol><li>사과</li><li>포도</li></ol></li></ol>');
});

test('the parent caret and a selection starting after its label target different levels', async ({ page }) => {
  await setContent(page, '<ol><li>과일<ul><li>사과</li></ul></li></ol>');
  const states = await page.evaluate(() => {
    const editor = window.harness.editors.a;
    const parent = editor.el!.querySelector('li')!;
    const selection = getSelection()!;
    selection.collapse(parent, 1);
    const caret = editor.isListActive('ol');
    selection.setBaseAndExtent(parent.firstChild!, 2, parent.querySelector('li')!.firstChild!, 2);
    return [caret, editor.isListActive('ul')];
  });
  expect(states).toEqual([true, true]);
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

test('switching a run of list items moves the unselected tail at most once', async ({ page }) => {
  const items = Array.from({ length: 32 }, (_, i) => `<li>item-${i}</li>`).join('');
  await setContent(page, '<ol><li>before</li>' + items + '<li>after</li></ol>');
  await select(page, 'item-0', 'item-31');
  const moves = await page.evaluate(() => {
    const editor = window.harness.editors.a;
    const tail = editor.el!.querySelector('ol')!.lastElementChild!;
    const observer = new MutationObserver(() => {});
    observer.observe(editor.el!, { childList: true, subtree: true });
    editor.toggleList('ul');
    const records = observer.takeRecords();
    observer.disconnect();
    return records.filter(record => [...record.removedNodes].includes(tail)).length;
  });
  await expectHTML(page, '<ol><li>before</li></ol><ul>' + items + '</ul><ol><li>after</li></ol>');
  expect(moves).toBeLessThanOrEqual(1);
});
