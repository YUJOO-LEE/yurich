import { expect, test } from '@playwright/test';
import type { MarkdownEditorInstance } from '../../../src';
import { caret, execute, getHTML, getJSON, paste, redo, select, undo } from '../../harness/helpers';
import { openBlock } from '../fixtures';

test('selecting a document that starts with a table formats its cells and following text', async ({ page }) => {
  const root = await openBlock(page, 'Table', '<table><tr><td>A</td><td>B</td></tr></table><p>End</p>');
  const original = await getHTML(page);
  await root.evaluate(el => {
    const { editors: { a }, extensions, Table } = window.harness;
    a.setOptions({ extensions: [Table, ...extensions] });
    getSelection()!.selectAllChildren(el);
  });
  await execute(page, 'setHeading', 2);
  await expect(root.locator('h2')).toHaveText(['A', 'B', 'End']);
  await expect(root.locator('td')).toHaveCount(2);
  await undo(page);
  expect(await getHTML(page)).toBe(original);
});

test('list commands inside a cell leave the surrounding task checked', async ({ page }) => {
  const root = await openBlock(page, 'Table', '');
  await page.evaluate(() => {
    const { editors: { a }, TaskList, Table, extensions } = window.harness;
    a.setOptions({ extensions: [TaskList, Table, ...extensions] });
    a.setHTML('<ul><li data-checked="true">Tasks<table><tr><td>Apple</td></tr></table></li></ul>');
  });
  for (const command of ['toggleTaskList', 'toggleUnorderedList']) {
    await caret(page, 'Apple', 'start');
    await execute(page, command);
    await expect(root.locator('li[data-checked=true] > table td li')).toHaveText('Apple');
    await caret(page, 'Apple', 'start');
    await page.keyboard.press('Backspace');
    await expect(root.locator('li[data-checked=true] > table td > p')).toHaveText('Apple');
    await undo(page);
    await expect(root.locator('td li')).toHaveText('Apple');
    await undo(page);
    await expect(root.locator('td > p')).toHaveText('Apple');
  }
});

test('Backspace and quote commands in a cell respect the table boundary', async ({ page }) => {
  const root = await openBlock(page, 'Table', '');
  const table = '<table><tr><td>Apple</td><td>Pear</td></tr></table>';
  const quoted = () => page.evaluate(() => window.harness.editors.a.isActive('toggleBlockquote'));
  for (const html of ['<ul><li>' + table + '</li></ul>', '<blockquote><p>Intro</p>' + table + '<p>End</p></blockquote>']) {
    await page.evaluate(html => {
      const { editors: { a }, Table, extensions } = window.harness;
      a.setOptions({ extensions: [Table, ...extensions] });
      a.setHTML(html);
    }, html);
    const original = await getHTML(page);
    await caret(page, 'Apple', 'start');
    await page.keyboard.press('Backspace');
    expect(await getHTML(page)).toBe(original);
    await caret(page, 'Pear', 'start');
    expect(await quoted()).toBe(false);
    await execute(page, 'toggleBlockquote');
    await expect(root.locator('td > blockquote')).toHaveText('Pear');
    expect(await quoted()).toBe(true);
    await page.keyboard.press('Backspace');
    expect(await getHTML(page)).toBe(original);
    await undo(page);
    await execute(page, 'toggleBlockquote');
    expect(await getHTML(page)).toBe(original);
  }
});

test('empty tables and tables with captions keep their text, counts and valid HTML on reload', async ({ page }) => {
  await openBlock(page, 'Table', '', 'markdown');
  for (const table of ['<table></table>', '<table><caption>과일</caption><tr><td>사과</td></tr></table>']) {
    const result = await page.evaluate(table => {
      const editor = window.harness.editors.a as MarkdownEditorInstance;
      editor.setHTML('<p>A</p>' + table + '<p>B</p>');
      const html = editor.getHTML();
      const text = editor.getText();
      const count = editor.getCharacterCount();
      editor.setHTML(html);
      return { html, text, count, reloaded: editor.getHTML(), markdown: editor.getMarkdown(), json: editor.getJSON() };
    }, table);
    expect(result.count).toBe(result.text.length);
    expect(result.reloaded).toBe(result.html);
    if (table === '<table></table>') {
      expect(result.html).toBe('<p>A</p><table></table><p>B</p>');
    } else {
      expect(result.text).toContain('과일');
      expect(result.markdown).toContain('과일\n\n| 사과 |');
      expect(result.json.content[1].content?.[0].type).toBe('tableCaption');
    }
  }
});

test('a caption cannot insert a table or run commands on an enclosing cell', async ({ page }) => {
  await openBlock(page, 'Table', '<p>before</p><table><tr><td>left<table><caption>Fruit</caption>' +
    '<tr><td>Apple</td></tr></table></td><td>right</td></tr></table>');
  const original = await getHTML(page);
  const insert = page.locator('#toolbar-a [data-command="insertTable"]');
  await caret(page, 'Fruit', 2);
  await expect(insert).toBeDisabled();
  await execute(page, 'insertTable');
  await execute(page, 'deleteTable');
  expect(await getHTML(page)).toBe(original);
  await select(page, 'fore', 'Fr');
  await expect(insert).toBeDisabled();
  await execute(page, 'insertTable');
  expect(await getHTML(page)).toBe(original);
  await caret(page, 'before');
  await expect(insert).toBeEnabled();
});

test('Table alone splits a paragraph, inserts cells, moves with Tab and edits both axes', async ({ page }) => {
  const root = await openBlock(page, 'Table', '<p>leftright</p>', 'markdown');
  await caret(page, 'left');
  await execute(page, 'insertTable', { rows: 2, columns: 3 });
  await expect(root.locator('td')).toHaveCount(6);
  await expect(root.locator(':scope > p')).toHaveText(['left', 'right']);
  await page.keyboard.insertText('가');
  await page.keyboard.press('Tab');
  await page.keyboard.insertText('나');
  await expect(root.locator('td')).toHaveText(['가', '나', '', '', '', '']);
  await execute(page, 'addColumnBefore');
  await expect(root.locator('td')).toHaveCount(8);
  await execute(page, 'deleteColumn');
  await expect(root.locator('td')).toHaveText(['가', '나', '', '', '', '']);
  await execute(page, 'addRowAfter');
  await expect(root.locator('tr')).toHaveCount(3);
  await execute(page, 'deleteRow');
  await expect(root.locator('tr')).toHaveCount(2);
  await execute(page, 'deleteTable');
  await expect(root.locator('table')).toHaveCount(0);
  await undo(page);
  await expect(root.locator('td')).toHaveText(['가', '나', '', '', '', '']);
});

test('table import validates span attributes and keeps cell contents on split', async ({ page }) => {
  const root = await openBlock(page, 'Table', '<p><br></p>', 'markdown');
  await root.click();
  await paste(page, { html: '<table>\n<tr><td rowspan="2" colspan="2" onclick="alert(0)">A</td><td>B</td></tr>\n<tr><td>C</td></tr></table>' });
  await caret(page, 'A');
  const saved = await getHTML(page);
  expect(saved).not.toContain('onclick');
  expect((await getJSON(page)).content[0].content?.[0].content?.[0].content?.[0].attrs)
    .toEqual({ rowSpan: 2, colSpan: 2 });
  await execute(page, 'splitCell');
  await expect(root.locator('td')).toHaveText(['A', '', 'B', '', '', 'C']);
  await undo(page);
  expect(await getHTML(page)).toBe(saved);
});

test('cell text, counter, maxLength and paste truncation agree', async ({ page }) => {
  const root = await openBlock(page, 'Table', '<table><tr><td>한</td><td>나</td></tr></table>', 'markdown');
  await page.evaluate(() => window.harness.editors.a.setOptions({ maxLength: 4 }));
  await caret(page, '한');
  await paste(page, { text: '👨‍👩‍👧‍👧foo' });
  await expect(root.locator('td')).toHaveText(['한👨‍👩‍👧‍👧', '나']);
  expect(await page.evaluate(() => {
    const e = window.harness.editors.a;
    return [e.getText(), e.getCharacterCount()];
  })).toEqual(['한👨‍👩‍👧‍👧\n나', 4]);
});

test('merging cells preserves paragraphs, marks, images and the visible count in document order', async ({ page }) => {
  const root = await openBlock(page, 'Table', '', 'markdown');
  const original = await page.evaluate(() => {
    const h = window.harness;
    const e = h.editors.a;
    e.setOptions({ extensions: [h.Table, h.Image, ...h.extensions] });
    e.setHTML('<table><tr><td><strong>사과</strong></td><td>포도</td></tr>' +
      '<tr><td>귤</td><td><img src="' + location.origin + '/fruit.png" alt="배"></td></tr></table>');
    e.setOptions({ maxLength: e.getCharacterCount() });
    return e.getHTML();
  });
  await root.evaluate(el => {
    const cells = el.querySelectorAll('td p');
    getSelection()!.setBaseAndExtent(cells[3], 1, cells[0].firstChild!.firstChild!, 0);
  });
  await execute(page, 'mergeCells');
  await expect(root.locator('td')).toHaveCount(1);
  await expect(root.locator('td p')).toHaveText(['사과', '포도', '귤', '']);
  await expect(root.locator('td strong')).toHaveText('사과');
  await expect(root.locator('td img')).toHaveAttribute('alt', '배');
  expect(await page.evaluate(() => {
    const e = window.harness.editors.a;
    return [e.getText(), e.getCharacterCount()];
  })).toEqual(['사과\n포도\n귤\n', 8]);
  await undo(page);
  expect(await getHTML(page)).toBe(original);
  await redo(page);
  await page.evaluate(() => window.harness.editors.a.setOptions({ maxLength: undefined }));
  await execute(page, 'splitCell');
  await expect(root.locator('td')).toHaveCount(4);
  await expect(root.locator('td').first().locator('p')).toHaveText(['사과', '포도', '귤', '']);
});

test('merging into an empty first cell leaves no extra blank line', async ({ page }) => {
  const root = await openBlock(page, 'Table', '<table><tr><td></td><td>사과</td><td>포도</td></tr></table>', 'markdown');
  await root.evaluate(el => getSelection()!.collapse(el.querySelector('p'), 0));
  await execute(page, 'mergeCells', { rows: 1, columns: 3 });
  await expect(root.locator('td p')).toHaveText(['사과', '포도']);
  expect(await page.evaluate(() => window.harness.editors.a.getText())).toBe('사과\n포도');
});

test('merge, split, undo and editing across a span keep the table grid intact', async ({ page }) => {
  const root = await openBlock(page, 'Table',
    '<table><tr><td>A</td><td></td><td>B</td></tr><tr><td></td><td></td><td>C</td></tr></table>', 'markdown');
  await caret(page, 'A');
  await execute(page, 'mergeCells', { rows: 2, columns: 2 });
  const first = root.locator('td').first();
  await expect(first).toHaveAttribute('rowspan', '2');
  await expect(first).toHaveAttribute('colspan', '2');
  const merged = await getHTML(page);
  await undo(page);
  await expect(root.locator('td')).toHaveCount(6);
  await redo(page);
  expect(await getHTML(page)).toBe(merged);
  await caret(page, 'C');
  await execute(page, 'addRowBefore');
  await expect(first).toHaveAttribute('rowspan', '3');
  await execute(page, 'deleteRow');
  expect(await getHTML(page)).toBe(merged);
  await caret(page, 'A');
  await execute(page, 'splitCell');
  await expect(root.locator('td')).toHaveText(['A', '', 'B', '', '', 'C']);
});

test('backward mouse selection merges the same empty rectangle and Tab continues after it', async ({ page }) => {
  const root = await openBlock(page, 'Table',
    '<table><tr><td>A</td><td></td></tr><tr><td></td><td></td></tr></table>', 'markdown');
  await root.evaluate(el => {
    const cells = el.querySelectorAll('td p');
    getSelection()!.setBaseAndExtent(cells[3], 0, cells[0].firstChild!, 0);
  });
  await execute(page, 'mergeCells');
  await expect(root.locator('td')).toHaveCount(1);
  await expect(root.locator('td')).toHaveAttribute('rowspan', '2');
  await page.keyboard.press('Tab');
  await page.keyboard.insertText('B');
  await expect(root.locator('tr')).toHaveCount(3);
  await expect(root.locator('td')).toHaveText(['A', 'B', '']);
  await page.keyboard.press('Shift+Tab');
  await execute(page, 'splitCell');
  await expect(root.locator('td')).toHaveText(['A', '', '', '', 'B', '']);
});

test('deleting a row that owns a merged cell moves its content to the surviving row', async ({ page }) => {
  const root = await openBlock(page, 'Table',
    '<table><tr><td rowspan="2">A</td><td>B</td></tr><tr><td>C</td></tr></table>', 'markdown');
  await caret(page, 'B');
  await execute(page, 'deleteRow');
  await expect(root.locator('td')).toHaveText(['A', 'C']);
  await expect(root.locator('td[rowspan]')).toHaveCount(0);
  await execute(page, 'deleteRow');
  await expect(root.locator('table')).toHaveCount(0);
});

test('a merge cannot cut through a span or cross a header boundary', async ({ page }) => {
  const root = await openBlock(page, 'Table',
    '<table><thead><tr><th>Head</th><th></th></tr></thead>' +
    '<tbody><tr><td colspan="2"></td></tr><tr><td>A</td><td></td></tr></tbody></table>', 'markdown');
  const saved = await getHTML(page);
  await caret(page, 'Head');
  await execute(page, 'mergeCells', { rows: 2, columns: 2 });
  expect(await getHTML(page)).toBe(saved);
  await execute(page, 'addRowAfter');
  await expect(root.locator('thead th')).toHaveCount(4);
  await undo(page);
  await caret(page, 'A');
  await execute(page, 'mergeCells', { rows: 1, columns: 3 });
  expect(await getHTML(page)).toBe(saved);
  await page.evaluate(() => window.harness.editors.a.setEditable(false));
  await execute(page, 'deleteTable');
  expect(await getHTML(page)).toBe(saved);
});

test('cross-cell typing, deletion and rich paste preserve every row and cell', async ({ page }) => {
  const root = await openBlock(page, 'Table',
    '<table><tr><td>red</td><td>green</td></tr><tr><td>blue</td><td>orange</td></tr></table>', 'markdown');
  const saved = await getHTML(page);
  for (const action of ['type', 'delete', 'paste']) {
    await select(page, 'ed', 'oran');
    if (action === 'paste') await paste(page, { html: '<p>C</p><p>D</p>' });
    else if (action === 'type') await page.keyboard.insertText('A');
    else await page.keyboard.press('Backspace');
    await expect(root.locator('td')).toHaveText([action === 'paste' ? 'rCD' : action === 'type' ? 'rA' : 'r', '', '', 'ge']);
    await undo(page);
    expect(await getHTML(page)).toBe(saved);
  }
});
