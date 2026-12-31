import { expect, test, type Page } from '@playwright/test';
import { caret, execute, getHTML, paste, redo, select, undo } from '../../harness/helpers';
import { openBlock } from '../fixtures';

function openTable(page: Page, rows: string) {
  return openBlock(page, 'Table', '<table>' + rows + '</table>');
}

const actions = (page: Page) => page.evaluate(() => {
  const editor = window.harness.editors.a;
  return {
    table: editor.isActive('table'),
    merge: editor.isActive('mergeCells'),
    split: editor.isActive('splitCell'),
  };
});

const fruitTable = '<table><tr><td>사과</td><td>배</td></tr><tr><td>귤</td><td>포도</td></tr></table>';

test('Delete and Backspace at a caret cannot join cells or adjacent paragraphs across a table', async ({ page }) => {
  await openBlock(page, 'Table', '<p>before</p>' + fruitTable + '<p>after</p>');
  const original = await getHTML(page);
  for (const [left, right] of [['before', '사과'], ['사과', '배'], ['배', '귤'], ['포도', 'after']]) {
    await caret(page, left);
    await page.keyboard.press('Delete');
    expect(await getHTML(page)).toBe(original);
    await caret(page, right, 'start');
    await page.keyboard.press('Backspace');
    expect(await getHTML(page)).toBe(original);
  }
  expect(await page.evaluate(() => window.harness.editors.a.history.canUndo())).toBe(false);
});

test('Delete and Backspace still join paragraphs and remove text within a cell', async ({ page }) => {
  const root = await openTable(page, '<tr><td><p>Apple</p><p>Pear</p></td><td>Plum</td></tr>');
  await caret(page, 'Apple');
  await page.keyboard.press('Delete');
  await expect(root.locator('td p')).toHaveText(['ApplePear', 'Plum']);
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Delete');
  await expect(root.locator('td p')).toHaveText(['Applear', 'Plum']);
});

test('block paste in a caption keeps the table intact and counts both surviving lines', async ({ page }) => {
  const root = await openTable(page, '<caption>과일</caption><tr><td>사과</td></tr>');
  const original = await getHTML(page);
  await caret(page, '과일', 1);
  await expect(page.locator('#toolbar-a [data-command="insertTable"]')).toBeDisabled();
  await execute(page, 'insertTable');
  expect(await getHTML(page)).toBe(original);
  await page.evaluate(() => window.harness.editors.a.setOptions({ maxLength: 10 }));
  await paste(page, { html: '<p>수</p><p>👩‍💻원</p>' });
  expect(await root.locator('table').count()).toBe(1);
  await expect(root.locator('caption')).toHaveText('과수👩‍💻일');
  expect(await page.evaluate(() => window.harness.editors.a.getText())).toBe('과\n수\n👩‍💻\n일\n사과');
  await undo(page);
  expect(await getHTML(page)).toBe(original);
});

test('replacement across a caption, cells and outside paragraphs preserves unselected text', async ({ page }) => {
  const root = await openBlock(page, 'Table', '<p>before</p><table><caption>Fruit</caption>' +
    '<tr><td>Apple</td><td>Pear</td></tr></table><p>after</p>');
  const original = await getHTML(page);
  await select(page, 'uit', 'Pe');
  await page.keyboard.insertText('X');
  await expect(root.locator('caption')).toHaveText('FrX');
  await expect(root.locator('td')).toHaveText(['', 'ar']);
  const edited = await getHTML(page);
  await undo(page);
  expect(await getHTML(page)).toBe(original);
  await redo(page);
  expect(await getHTML(page)).toBe(edited);
  await undo(page);
  await select(page, 'fore', 'Fr');
  await paste(page, { text: 'X' });
  await expect(root.locator(':scope > p')).toHaveText(['beX', 'after']);
  await expect(root.locator('caption')).toHaveText('uit');
  await expect(root.locator('td')).toHaveText(['Apple', 'Pear']);
  await undo(page);
  await select(page, { text: 'after', at: 2 }, { text: 'Fruit', at: 2 });
  await paste(page, { html: '<p>X</p><p>Y</p>' });
  await expect(root.locator(':scope > p')).toHaveText(['before', 'ter']);
  await expect(root.locator('caption')).toHaveText('FrXY');
  await expect(root.locator('td')).toHaveText(['', '']);
});

test('a nested caption remains inside its own table when editing across the outer row', async ({ page }) => {
  const root = await openTable(page, '<tr><td>left<table><caption>Fruit</caption><tr><td>Apple</td></tr></table>' +
    'suffix</td><td>right</td></tr>');
  const original = await getHTML(page);
  await select(page, 'uit', 'ri');
  await paste(page, { html: '<p>X</p><p>Y</p>' });
  await expect(root.locator('td table caption')).toHaveText('FrXY');
  await expect(root.locator('td')).toHaveText(['leftFrXY', '', 'ght']);
  await undo(page);
  expect(await getHTML(page)).toBe(original);
});

test('typing, deletion and undo across the end of a table preserve every cell and the following text', async ({ page }) => {
  const root = await openBlock(page, 'Table', fruitTable + '<p>오늘 날씨</p>');
  const before = await getHTML(page);
  for (const key of ['탕', 'Backspace', 'Delete']) {
    await select(page, '과', '오늘');
    expect((await actions(page)).merge).toBe(false);
    if (key === '탕') await page.keyboard.insertText(key);
    else await page.keyboard.press(key);
    expect(await root.locator('td').allTextContents()).toEqual([key === '탕' ? '사탕' : '사', '', '', '']);
    expect(await root.locator(':scope > p').textContent()).toBe(' 날씨');
    const edited = await getHTML(page);
    await undo(page);
    expect(await getHTML(page)).toBe(before);
    await redo(page);
    expect(await getHTML(page)).toBe(edited);
    await undo(page);
  }
});

test('a backward replacement from a paragraph into a table keeps the suffix in its cell', async ({ page }) => {
  const root = await openBlock(page, 'Table', '<p>어제 소식</p><p>삭제</p>' + fruitTable);
  const before = await getHTML(page);
  await select(page, { text: '포도', at: 1 }, { text: '어제', at: 1 });
  await page.evaluate(() => window.harness.editors.a.replaceSelection('린'));
  expect(await root.locator(':scope > p').allTextContents()).toEqual(['어린']);
  expect(await root.locator('td').allTextContents()).toEqual(['', '', '', '도']);
  await page.keyboard.insertText('이');
  expect(await root.locator(':scope > p').allTextContents()).toEqual(['어린이']);
  await undo(page);
  await undo(page);
  expect(await getHTML(page)).toBe(before);
});

test('rich paste between tables clears selected cells without merging tables or changing spans', async ({ page }) => {
  const root = await openBlock(page, 'Table', fruitTable +
    '<p>삭제</p><table><tr><th colspan="2">제목</th></tr><tr><td>한글</td><td>본문</td></tr></table>');
  const before = await getHTML(page);
  await select(page, '과', '한');
  expect((await actions(page)).merge).toBe(false);
  await paste(page, { html: '<p>하나</p><p>둘</p>' });
  expect(await root.locator('td,th').allTextContents()).toEqual(['사하나둘', '', '', '', '', '글', '본문']);
  await expect(root.locator('th')).toHaveAttribute('colspan', '2');
  await expect(root.locator(':scope > p')).toHaveCount(0);
  await undo(page);
  expect(await getHTML(page)).toBe(before);
});

test('paste at a table boundary reserves surviving cell separators and clips whole graphemes', async ({ page }) => {
  const root = await openBlock(page, 'Table', fruitTable + '<p>오늘 날씨</p>');
  await page.evaluate(() => window.harness.editors.a.setOptions({ maxLength: 10 }));
  await select(page, '과', '오늘');
  await paste(page, { text: '👩‍💻한글' });
  expect(await root.locator('td').allTextContents()).toEqual(['사👩‍💻한', '', '', '']);
  expect(await page.evaluate(() => {
    const editor = window.harness.editors.a;
    return [editor.getText(), editor.getCharacterCount()];
  })).toEqual(['사👩‍💻한\n\n\n\n 날씨', 10]);
});

test('pasting through the end of the document reserves no trailing paragraph', async ({ page }) => {
  const root = await openBlock(page, 'Table', fruitTable);
  await root.evaluate(el => {
    window.harness.editors.a.setOptions({ maxLength: 6 });
    getSelection()!.setBaseAndExtent(el.querySelector('td p')!.firstChild!, 1, el, el.childNodes.length);
  });
  await paste(page, { text: '👩‍💻한글' });
  expect(await root.locator('td').allTextContents()).toEqual(['사👩‍💻한', '', '', '']);
  expect(await page.evaluate(() => window.harness.editors.a.getCharacterCount())).toBe(6);
});

test('a table fully enclosed by a paragraph selection can still be replaced', async ({ page }) => {
  await openBlock(page, 'Table', '<p>시작</p>' + fruitTable + '<p>끝말</p>');
  await select(page, '작', '끝');
  await page.keyboard.insertText('험');
  expect(await getHTML(page)).toBe('<p>시험말</p>');
});

test('each partially selected table keeps its cells across nested boundaries', async ({ page }) => {
  const root = await openTable(page, '<tr><td>left<table><tr><td>apple</td><td>pear</td></tr></table>suffix</td>' +
    '<td>middle</td><td>prefix<table><tr><td>plum</td><td>orange</td></tr></table>right</td></tr>');
  const original = await getHTML(page);
  await select(page, 'ple', 'ora');
  await page.keyboard.insertText('X');
  await expect(root.locator('td')).toHaveText(['leftapX', 'apX', '', '', 'ngeright', '', 'nge']);
  await undo(page);
  expect(await getHTML(page)).toBe(original);

  await select(page, 'ple', 'suf');
  await page.keyboard.press('Backspace');
  await expect(root.locator('td')).toHaveText(['leftapfix', 'ap', '', 'middle', 'prefixplumorangeright', 'plum', 'orange']);
  await undo(page);
  await select(page, 'ft', 'suf');
  await page.keyboard.insertText('X');
  await expect(root.locator('td')).toHaveText(['leXfix', 'middle', 'prefixplumorangeright', 'plum', 'orange']);
});

test('pasting between a nested table and an outside paragraph preserves both grids', async ({ page }) => {
  const root = await openBlock(page, 'Table', '<p>before</p><table><tr><td>left</td><td>prefix' +
    '<table><tr><td>apple</td><td>pear</td></tr></table>suffix</td><td>right</td></tr></table><p>after</p>');
  const original = await getHTML(page);
  await select(page, 'fore', 'pe');
  await paste(page, { text: 'X' });
  await expect(root.locator('td')).toHaveText(['', 'arsuffix', '', 'ar', 'right']);
  await expect(root.locator(':scope > p')).toHaveText(['beX', 'after']);
  await undo(page);
  expect(await getHTML(page)).toBe(original);
  await select(page, { text: 'after', at: 2 }, { text: 'apple', at: 2 });
  await paste(page, { html: '<p>X</p><p>Y</p>' });
  await expect(root.locator('td')).toHaveText(['left', 'prefixapXY', 'apXY', '', '']);
  await expect(root.locator(':scope > p')).toHaveText(['before', 'ter']);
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

for (const interruption of ['read-only mode', 'a new composition', 'disabling Table']) {
  test(`a cross-cell composition interrupted by ${interruption} leaves the other cells intact`, async ({ page }) => {
    const root = await openTable(page, '<tr><td>Apple</td><td>Pear</td><td>Plum</td></tr>');
    await select(page, 'ple', 'Pl');
    await root.evaluate((el, interruption) => {
      const editor = window.harness.editors.a;
      el.dispatchEvent(new CompositionEvent('compositionstart'));
      if (interruption === 'disabling Table') editor.setOptions({ extensions: [] });
      else {
        editor.setEditable(false);
        if (interruption === 'a new composition') {
          editor.setEditable(true);
          getSelection()!.collapse(el.querySelector('td p'), 0);
          el.dispatchEvent(new CompositionEvent('compositionstart'));
        }
      }
      el.dispatchEvent(new CompositionEvent('compositionend', { data: '한' }));
    }, interruption);
    await expect(root).toHaveText('ApplePearPlum');
  });
}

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

test('a single range must cover exactly the cells being merged in either direction', async ({ page }) => {
  const root = await openTable(page, '<tr><td>A</td><td>B</td><td>C</td></tr><tr><td>D</td><td>E</td><td>F</td></tr>');
  const original = await getHTML(page);
  for (const [from, to] of [['C', 'D'], ['B', 'E']]) {
    for (const backward of [false, true]) {
      const start = { text: from, at: 0 };
      const end = { text: to, at: 1 };
      await select(page, backward ? end : start, backward ? start : end);
      expect((await actions(page)).merge).toBe(false);
      await execute(page, 'mergeCells');
      expect(await getHTML(page)).toBe(original);
    }
  }
  await select(page, 'B', 'E');
  await execute(page, 'mergeCells', { rows: 1, columns: 2 });
  await expect(root.locator('td')).toHaveText(['A', 'BC', 'D', 'E', 'F']);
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

test('Tab and Shift+Tab stay in the outer row when a cell starts with a nested table', async ({ page }) => {
  const root = await openTable(page, '<tr><td>Left</td><td><table><tr><td>Inner</td></tr></table></td><td>Right</td></tr>');
  await caret(page, 'Left');
  await page.keyboard.press('Tab');
  expect((await actions(page)).table).toBe(true);
  await page.keyboard.press('Tab');
  await page.keyboard.insertText('1');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.insertText('2');
  await expect(root.locator('td')).toHaveText(['Left', '2Inner', 'Inner', '1Right']);
  await expect(root.locator('td > table td')).toHaveText('Inner');
});

test('Tab and Shift+Tab enter the first list item of a cell after any checkbox', async ({ page }) => {
  const root = await openBlock(page, 'Table', '');
  await page.evaluate(() => {
    const { editors: { a }, Table, TaskList, extensions } = window.harness;
    a.setOptions({ extensions: [Table, TaskList, ...extensions] });
    a.setHTML('<table><tr><td>A</td><td><ol><li>B</li><li>C</li></ol></td>' +
      '<td><ul><li data-checked="true"><p>D</p></li></ul></td></tr></table>');
  });
  await caret(page, 'A');
  await page.keyboard.press('Tab');
  await page.keyboard.insertText('1');
  await page.keyboard.press('Tab');
  await page.keyboard.insertText('2');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.insertText('3');
  await expect(root.locator('li')).toHaveText(['31B', 'C', '2D']);
  await expect(root.locator('li p')).toHaveText('2D');
  await expect(root.locator('li > input:first-child')).toBeChecked();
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
  expect(await getHTML(page)).toBe(original);
  await select(page, { text: 'C', at: 'end' }, { text: 'A', at: 'start' });
  await execute(page, 'mergeCells');
  await expect(root.locator('td')).toHaveCount(1);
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
