import { expect, test, type Page } from '@playwright/test';
import { caret, execute, getHTML, openHarness, select } from './helpers';

async function openTable(page: Page, rows: string) {
  await openHarness(page);
  await page.evaluate(source => {
    const { Table, editors: { a } } = window.harness;
    a.setOptions({ extensions: [Table] });
    a.setHTML('<table>' + source + '</table>', { history: false });
    a.focus();
  }, rows);
  return page.locator('.editor-a');
}

const actions = (page: Page) => page.evaluate(() => {
  const editor = window.harness.editors.a;
  return {
    table: editor.isActive('table'),
    merge: editor.isActive('mergeCells'),
    split: editor.isActive('splitCell'),
  };
});

test('merge and split are available only for a matching selection', async ({ page }) => {
  const root = await openTable(page, '<thead><tr><th colspan="3">Head</th></tr></thead>' +
    '<tbody><tr><td>Apple</td><td>Pear</td><td>Plum</td></tr></tbody>');
  const original = await getHTML(page);
  const neither = { table: true, merge: false, split: false };
  await caret(page, 'Apple');
  expect(await actions(page)).toEqual(neither);
  await execute(page, 'mergeCells');
  await select(page, 'Apple');
  expect(await actions(page)).toEqual(neither);
  await select(page, 'Head', 'Plum');
  expect(await actions(page)).toEqual(neither);
  await execute(page, 'mergeCells');
  await execute(page, 'splitCell');
  expect(await getHTML(page)).toBe(original);
  expect(await page.evaluate(() => window.harness.editors.a.history.canUndo())).toBe(false);

  await select(page, 'Pear', 'Apple');
  expect(await actions(page)).toEqual({ ...neither, merge: true });
  await execute(page, 'mergeCells');
  expect(await actions(page)).toEqual({ ...neither, split: true });
  await select(page, 'Apple', 'Pear');
  expect(await actions(page)).toEqual({ ...neither, split: true });
  await execute(page, 'splitCell');
  expect(await actions(page)).toEqual(neither);
  await expect(root.locator('td')).toHaveText(['ApplePear', '', 'Plum']);
});

test('a selection cutting through a span cannot enable or execute a merge', async ({ page }) => {
  await openTable(page, '<tr><td>A</td><td rowspan="2">B</td><td>C</td></tr>' +
    '<tr><td>D</td><td>E</td></tr>');
  const original = await getHTML(page);
  await select(page, 'A', 'C');
  expect(await actions(page)).toEqual({ table: true, merge: false, split: false });
  await execute(page, 'mergeCells');
  expect(await getHTML(page)).toBe(original);
  await select(page, 'A', 'E');
  expect(await actions(page)).toEqual({ table: true, merge: true, split: false });
});

test('dragging across two cells enables merging only the selected cells', async ({ page, browserName }) => {
  const root = await openTable(page, '<tr><td>Apple</td><td>Pear</td><td>Plum</td></tr>');
  const cells = root.locator('td p');
  const first = (await cells.first().boundingBox())!;
  const second = (await cells.nth(1).boundingBox())!;
  await page.mouse.move(first.x + 2, first.y + first.height / 2);
  await page.mouse.down();
  await page.mouse.move(second.x + second.width - 2, second.y + second.height / 2, { steps: 10 });
  await page.mouse.up();
  if (browserName === 'firefox') {
    expect(await page.evaluate(() => getSelection()!.rangeCount)).toBe(2);
  }
  expect(await actions(page)).toEqual({ table: true, merge: true, split: false });
  await execute(page, 'mergeCells');
  await expect(root.locator('td')).toHaveText(['ApplePear', 'Plum']);
  await expect(root.locator('td').first()).toHaveAttribute('colspan', '2');
  expect(await actions(page)).toEqual({ table: true, merge: false, split: true });
});

test('Firefox multiple ranges must select every whole cell of a rectangle', async ({ page, browserName }) => {
  test.skip(browserName !== 'firefox', 'Only Firefox supports multiple selection ranges');
  const root = await openTable(page, '<tr><td>A</td><td>B</td><td>C</td></tr><tr><td>D</td><td>E</td><td>F</td></tr>');
  const original = await getHTML(page);
  const choose = (indices: number[], text = false) => root.evaluate((el, selection) => {
    const cells = el.querySelectorAll('td');
    const current = getSelection()!;
    current.removeAllRanges();
    for (const index of selection.indices) {
      const range = new Range();
      if (selection.text) range.selectNodeContents(cells[index].querySelector('p')!);
      else range.selectNode(cells[index]);
      current.addRange(range);
    }
  }, { indices, text });
  for (const indices of [[0, 2], [0, 1, 3], [0, 4]]) {
    await choose(indices);
    expect(await actions(page)).toEqual({ table: true, merge: false, split: false });
    await execute(page, 'mergeCells');
    await execute(page, 'mergeCells', { rows: 2, columns: 2 });
    expect(await getHTML(page)).toBe(original);
  }
  await choose([0, 1], true);
  expect(await actions(page)).toEqual({ table: false, merge: false, split: false });
  await execute(page, 'mergeCells');
  expect(await getHTML(page)).toBe(original);
  await choose([4, 3, 1, 0]);
  expect(await actions(page)).toEqual({ table: true, merge: true, split: false });
  await execute(page, 'mergeCells');
  await expect(root.locator('td')).toHaveText(['ABDE', 'C', 'F']);
});

test('Tab skips covered rows, starts a new row in column one and goes back to the last cell', async ({ page }) => {
  const root = await openTable(page,
    '<tr><td rowspan="2">A</td><td rowspan="2">B</td></tr><tr></tr><tr><td>C</td><td>D</td></tr>');
  await caret(page, 'B');
  await page.keyboard.press('Tab');
  await page.keyboard.insertText('1');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.insertText('2');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.insertText('3');
  await expect(root.locator('td')).toHaveText(['A', 'B', '1C', '3D', '2', '']);
});

test('editing columns through merged headers keeps the right span and the selected column', async ({ page }) => {
  const root = await openTable(page, '<thead><tr><th colspan="2" rowspan="2">H</th></tr><tr></tr></thead>' +
    '<tbody><tr><td>A</td><td>B</td></tr></tbody>');
  const original = await getHTML(page);
  await caret(page, 'B');
  await execute(page, 'addColumnBefore');
  await expect(root.locator('th')).toHaveAttribute('colspan', '3');
  await execute(page, 'deleteColumn');
  expect(await getHTML(page)).toBe(original);
  await execute(page, 'addColumnAfter');
  await expect(root.locator('thead tr:nth-child(2) th')).toHaveCount(1);
  await page.keyboard.insertText('C');
  await expect(root.locator('td')).toHaveText(['A', 'B', 'C']);
});

test('column edits respect short rows, gaps and spans starting in an earlier row', async ({ page }) => {
  const root = await openTable(page, '<tr><td>A</td></tr>' +
    '<tr><td>B</td><td rowspan="2" colspan="2">C</td></tr><tr><td>D</td></tr>' +
    '<tr><td>E</td><td>F</td><td rowspan="2">G</td></tr><tr><td>H</td></tr>' +
    '<tr><td>I</td><td>J</td><td>K</td></tr>');
  const original = await getHTML(page);
  const lengths = () => root.locator('tr').evaluateAll(rows => rows.map(row => row.children.length));
  await caret(page, 'K');
  await execute(page, 'addColumnBefore');
  expect(await lengths()).toEqual([1, 2, 1, 4, 1, 4]);
  await expect(root.locator('td[colspan]')).toHaveAttribute('colspan', '3');
  await execute(page, 'deleteColumn');
  expect(await getHTML(page)).toBe(original);
  await execute(page, 'addColumnAfter');
  expect(await lengths()).toEqual([1, 3, 2, 4, 1, 4]);
  await execute(page, 'deleteColumn');
  expect(await getHTML(page)).toBe(original);
});

test('partial rectangles leave merges untouched and a complete rectangle merges each cell once', async ({ page }) => {
  const root = await openTable(page, '<tr><td>A</td><td rowspan="2" colspan="2">B</td></tr><tr><td>C</td></tr>');
  const original = await getHTML(page);
  await caret(page, 'A');
  await execute(page, 'mergeCells', { rows: 1, columns: 3 });
  await execute(page, 'mergeCells', { rows: 2, columns: 2 });
  expect(await getHTML(page)).toBe(original);
  await select(page, 'C', 'B');
  await execute(page, 'mergeCells');
  await expect(root.locator('td p')).toHaveText(['A', 'B', 'C']);
  await execute(page, 'deleteColumn');
  await execute(page, 'deleteRow');
  await expect(root.locator('td')).toHaveAttribute('colspan', '2');
  await execute(page, 'splitCell');
  await expect(root.locator('td')).toHaveText(['ABC', '']);
});

test('row deletion in a ragged table leaves the caret in the surviving row', async ({ page }) => {
  const root = await openTable(page, '<tr><td>A</td><td>B</td></tr><tr><td>C</td></tr>');
  await caret(page, 'B');
  await execute(page, 'deleteRow');
  expect(await page.evaluate(() => window.harness.editors.a.isActive('table'))).toBe(true);
  await page.keyboard.insertText('1');
  await expect(root.locator('td')).toHaveText(['1C']);
});

test('imported row spans stop at their row group before inserting or splitting cells', async ({ page }) => {
  const root = await openTable(page, '<thead><tr><th rowspan="65534">H</th></tr></thead>' +
    '<tbody><tr><td rowspan="0">A</td><td>B</td></tr><tr><td>C</td></tr></tbody>');
  await caret(page, 'H');
  await execute(page, 'addRowAfter');
  await expect(root.locator('th[rowspan]')).toHaveCount(0);
  await expect(root.locator('thead tr').last().locator('th')).toHaveCount(2);
  await caret(page, 'A');
  await execute(page, 'splitCell');
  await expect(root.locator('td')).toHaveText(['A', 'B', '', 'C']);
});

test('an overlapping imported span cannot hide another cell in a merge', async ({ page }) => {
  await openTable(page, '<tr><td>A</td><td rowspan="2">B</td><td>C</td></tr>' +
    '<tr><td colspan="2">D</td></tr>');
  const original = await getHTML(page);
  await caret(page, 'A');
  await execute(page, 'mergeCells', { rows: 2, columns: 3 });
  expect(await getHTML(page)).toBe(original);
});

test('columns cannot grow a merged cell beyond the HTML span limit', async ({ page }) => {
  await openTable(page, '<tr><td colspan="1000">H</td></tr><tr><td>A</td><td colspan="999">B</td></tr>');
  const original = await getHTML(page);
  await caret(page, 'A');
  await execute(page, 'addColumnAfter');
  expect(await getHTML(page)).toBe(original);
});
