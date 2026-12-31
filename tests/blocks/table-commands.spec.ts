import { expect, test } from '@playwright/test';
import { caret, execute, getHTML, getJSON, paste, redo, select, undo } from '../helpers';
import { openBlock } from './fixtures';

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
