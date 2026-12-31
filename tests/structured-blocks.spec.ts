import { expect, test, type Page } from '@playwright/test';
import type { MarkdownEditorInstance } from '../src';
import { caret, execute, getHTML, getJSON, openHarness, paste, select, settle } from './helpers';

async function open(page: Page, feature: 'TaskList' | 'Table' | 'CodeHighlight', source: string) {
  await openHarness(page, '/tests/harness/?markdown');
  await page.evaluate(([key, html]) => {
    const editor = window.harness.editors.a;
    editor.setOptions({ extensions: [window.harness[key]] });
    editor.setHTML(html, { history: false });
    editor.focus();
  }, [feature, source] as const);
  return page.locator('.editor-a');
}

const undo = (page: Page) => page.evaluate(() => window.harness.editors.a.history.undo());
const redo = (page: Page) => page.evaluate(() => window.harness.editors.a.history.redo());

test('TaskList alone converts a selection, checks one item, and restores the state', async ({ page }) => {
  const root = await open(page, 'TaskList', '<p>사과</p><p>포도</p>');
  await select(page, '사과', '포도');
  await execute(page, 'toggleTaskList');
  const boxes = root.getByRole('checkbox');
  await expect(boxes).toHaveCount(2);
  await boxes.first().click();
  await expect(boxes.first()).toBeChecked();
  const saved = await getHTML(page);
  expect(saved).toContain('data-checked="true"');
  expect((await getJSON(page)).content[0].content?.[0]).toMatchObject({
    type: 'taskItem', attrs: { checked: true }, content: [{ type: 'text', text: '사과' }],
  });
  await undo(page);
  await expect(boxes.first()).not.toBeChecked();
  await redo(page);
  await expect(boxes.first()).toBeChecked();
  await page.evaluate(html => {
    const editor = window.harness.editors.a;
    editor.setHTML(html);
    editor.setEditable(false);
  }, saved);
  await boxes.first().click();
  await expect(boxes.first()).toBeChecked();
  expect(await getHTML(page)).toBe(saved);
});

test('new tasks start unchecked, and an empty item ends the list', async ({ page }) => {
  const root = await open(page, 'TaskList', '<ul><li data-checked="true">Done</li></ul>');
  await caret(page, 'Done');
  await page.keyboard.press('Enter');
  await expect(root.getByRole('checkbox')).toHaveCount(2);
  await expect(root.getByRole('checkbox').last()).not.toBeChecked();
  await page.keyboard.insertText('Next');
  await page.keyboard.press('ControlOrMeta+Enter');
  await expect(root.getByRole('checkbox').last()).toBeChecked();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await page.keyboard.insertText('Outside');
  await expect(root.locator(':scope > p')).toHaveText('Outside');
  await expect(root.getByRole('checkbox')).toHaveCount(2);
  expect(await page.evaluate(() => window.harness.editors.a.getText())).toBe('Done\nNext\nOutside');
});

test('typing task shortcuts respects inputRules and undo', async ({ page }) => {
  const root = await open(page, 'TaskList', '<p><br></p>');
  await root.click();
  await page.keyboard.type('[x] ');
  await expect(root.getByRole('checkbox')).toBeChecked();
  await page.keyboard.insertText('Apple');
  await expect(root.locator('li')).toHaveText('Apple');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Backspace');
  await expect(root.locator(':scope > p')).toHaveCount(1);
  await page.evaluate(() => window.harness.editors.a.setOptions({ inputRules: false }));
  await page.keyboard.type('[] ');
  await expect(root.locator(':scope > p')).toHaveText('[]');
});

test('a task turns into a bullet, a number and a paragraph without checkbox residue', async ({ page }) => {
  const root = await open(page, 'TaskList', '<ul><li data-checked="true">One</li><li>Two</li></ul>');
  await page.evaluate(() => {
    const h = window.harness;
    h.editors.a.setOptions({ extensions: [h.TaskList, ...h.extensions] });
  });
  await caret(page, 'One');
  await execute(page, 'toggleUnorderedList');
  expect(await getHTML(page)).toBe('<ul><li>One</li><li>Two</li></ul>');
  await execute(page, 'toggleTaskList');
  await expect(root.getByRole('checkbox')).toHaveCount(1);
  await execute(page, 'toggleOrderedList');
  expect(await getHTML(page)).toBe('<ol><li>One</li></ol><ul><li>Two</li></ul>');
  await execute(page, 'toggleTaskList');
  await execute(page, 'toggleTaskList');
  expect(await getHTML(page)).toBe('<p>One</p><ul><li>Two</li></ul>');
});

test('Table alone splits a paragraph, inserts cells, moves with Tab and edits both axes', async ({ page }) => {
  const root = await open(page, 'Table', '<p>leftright</p>');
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
  const root = await open(page, 'Table', '<p><br></p>');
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
  const root = await open(page, 'Table', '<table><tr><td>한</td><td>나</td></tr></table>');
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
  const root = await open(page, 'Table', '');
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
  const root = await open(page, 'Table', '<table><tr><td></td><td>사과</td><td>포도</td></tr></table>');
  await root.evaluate(el => getSelection()!.collapse(el.querySelector('p'), 0));
  await execute(page, 'mergeCells', { rows: 1, columns: 3 });
  await expect(root.locator('td p')).toHaveText(['사과', '포도']);
  expect(await page.evaluate(() => window.harness.editors.a.getText())).toBe('사과\n포도');
});

test('merge, split, undo and editing across a span keep the table grid intact', async ({ page }) => {
  const root = await open(page, 'Table',
    '<table><tr><td>A</td><td></td><td>B</td></tr><tr><td></td><td></td><td>C</td></tr></table>');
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
  const root = await open(page, 'Table',
    '<table><tr><td>A</td><td></td></tr><tr><td></td><td></td></tr></table>');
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
  const root = await open(page, 'Table',
    '<table><tr><td rowspan="2">A</td><td>B</td></tr><tr><td>C</td></tr></table>');
  await caret(page, 'B');
  await execute(page, 'deleteRow');
  await expect(root.locator('td')).toHaveText(['A', 'C']);
  await expect(root.locator('td[rowspan]')).toHaveCount(0);
  await execute(page, 'deleteRow');
  await expect(root.locator('table')).toHaveCount(0);
});

test('a merge cannot cut through a span or cross a header boundary', async ({ page }) => {
  const root = await open(page, 'Table',
    '<table><thead><tr><th>Head</th><th></th></tr></thead>' +
    '<tbody><tr><td colspan="2"></td></tr><tr><td>A</td><td></td></tr></tbody></table>');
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
  const root = await open(page, 'Table',
    '<table><tr><td>red</td><td>green</td></tr><tr><td>blue</td><td>orange</td></tr></table>');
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

test('empty task and table block placeholders without adding checkbox characters', async ({ page }) => {
  await open(page, 'TaskList', '<ul><li data-checked="false"><br></li></ul>');
  const result = await page.evaluate(() => {
    const h = window.harness;
    const e = h.editors.a;
    const task = [e.isEmpty(), e.getCharacterCount()];
    e.setOptions({ extensions: [h.Table] });
    e.setHTML('<table><tr><td></td></tr></table>');
    return [task, [e.isEmpty(), e.getCharacterCount()]];
  });
  expect(result).toEqual([[false, 0], [false, 0]]);
});

test('CodeHighlight alone colors code without editing markup, undo or selection', async ({ page }) => {
  const root = await open(page, 'CodeHighlight', '<p>const a = 7;</p>');
  await caret(page, 'a =');
  await execute(page, 'setCodeLanguage', 'ts');
  const saved = '<pre data-language="ts">const a = 7;</pre>';
  expect(await getHTML(page)).toBe(saved);
  expect((await getJSON(page)).content[0].attrs).toEqual({ language: 'ts' });
  await expect(root.locator('span')).toHaveCount(0);
  await settle(page);
  expect(await page.evaluate(() => {
    if (!CSS.highlights) return true;
    return Array.from(CSS.highlights).some(([key, group]) => key.endsWith('-keyword') && group.size > 0);
  })).toBe(true);
  await page.keyboard.insertText('0');
  expect(await getHTML(page)).toContain('const a =0 7;');
  await undo(page);
  expect(await getHTML(page)).toBe(saved);
  await undo(page);
  expect(await getHTML(page)).toBe('<p>const a = 7;</p>');
  await page.evaluate(() => window.harness.editors.a.setOptions({ extensions: [] }));
  expect(await page.evaluate(() => !CSS.highlights || !CSS.highlights.size)).toBe(true);
});

test('table Markdown keeps a valid header when cells are merged and pipes occur in a label', async ({ page }) => {
  const root = await open(page, 'Table',
    '<table><tr><td colspan="2">A|B</td></tr><tr><td>C</td><td>D</td></tr></table>');
  await page.evaluate(() => {
    const editor = window.harness.editors.a as MarkdownEditorInstance;
    editor.setMarkdown(editor.getMarkdown());
  });
  await expect(root.locator('th')).toHaveText(['A|B', '']);
  await expect(root.locator('td')).toHaveText(['C', 'D']);
});

test('a task with a block inside does not count the checkbox as another line', async ({ page }) => {
  await open(page, 'TaskList', '<ul><li data-checked="false"><p>👩‍💻</p></li></ul>');
  expect(await page.evaluate(() => {
    const editor = window.harness.editors.a;
    return [editor.getText(), editor.getCharacterCount()];
  })).toEqual(['👩‍💻', 1]);
});

test('empty tasks and code hard breaks survive Markdown export', async ({ page }) => {
  const root = await open(page, 'TaskList', '<ul><li data-checked="true"><br></li></ul>');
  const markdown = await page.evaluate(() => {
    const h = window.harness;
    const e = h.editors.a as MarkdownEditorInstance;
    e.setOptions({ extensions: [h.CodeHighlight, h.TaskList] });
    e.setHTML('<pre data-language="js">// one<br>const fruit = 2;</pre>' +
      '<ul><li data-checked="true"><br></li></ul>');
    const result = e.getMarkdown();
    e.setMarkdown(result);
    return result;
  });
  expect(markdown).toContain('// one\nconst fruit = 2;');
  await expect(root.getByRole('checkbox')).toBeChecked();
  await expect(root.locator('pre')).toHaveAttribute('data-language', 'js');
});

test('GFM tasks, table and language fences round trip with the optional modules', async ({ page }) => {
  await openHarness(page, '/tests/harness/?markdown');
  const source = ['- [x] 완료', '- [ ] 다음', '', '| A | B |', '| --- | --- |', '| 1 | 2 |', '', '```js', 'const answer = 42;', '```'].join('\n');
  const result = await page.evaluate(md => {
    const h = window.harness;
    const editor = h.editors.a as MarkdownEditorInstance;
    editor.setOptions({ extensions: [h.TaskList, h.Table, h.CodeHighlight] });
    editor.setMarkdown(md);
    const html = editor.getHTML();
    const text = editor.getMarkdown();
    editor.setMarkdown(text);
    return { text, html, after: editor.getHTML() };
  }, source);
  expect(result.text).toBe(source);
  expect(result.after).toBe(result.html);
});

test('native copy between editors preserves tasks, spans, code language and intentional breaks', async ({ page }) => {
  const root = await open(page, 'TaskList', '');
  const documents = [
    '<ul><li data-checked="true">Apple</li><li data-checked="false">Pear</li></ul>',
    '<ul><li data-checked="false"><br>Apple</li></ul>',
    '<table><tr><td colspan="2">A</td></tr><tr><td>B</td><td>C</td></tr></table>',
    '<pre data-language="json">{"price":5}</pre>',
  ];
  for (const html of documents) {
    const expected = await page.evaluate(source => {
      const h = window.harness;
      const { a, b } = h.editors;
      a.setOptions({ extensions: [h.TaskList, h.Table, h.CodeHighlight] });
      b.setOptions({ extensions: a.extensions });
      a.setHTML(source);
      b.setHTML('<p><br></p>');
      return a.getHTML();
    }, html);
    await root.evaluate(el => {
      el.focus();
      getSelection()!.selectAllChildren(el);
    });
    await page.keyboard.press('ControlOrMeta+c');
    await page.evaluate(() => {
      const b = window.harness.editors.b;
      b.focus();
      getSelection()!.collapse(b.el!.firstElementChild, 0);
    });
    await page.keyboard.press('ControlOrMeta+v');
    expect(await getHTML(page, 'b')).toBe(expected);
  }
});

test('a row covered by a merged cell adds no invisible character to the paste limit', async ({ page }) => {
  const root = await open(page, 'Table', '<table><tr><td rowspan="2">A</td></tr><tr></tr></table>');
  const initial = await page.evaluate(() => {
    const e = window.harness.editors.a;
    e.setOptions({ maxLength: 2 });
    return [e.getText(), e.getCharacterCount()];
  });
  expect(initial).toEqual(['A', 1]);
  await caret(page, 'A');
  await paste(page, { text: '한글' });
  await expect(root.locator('td')).toHaveText('A한');
});

test('rejecting a block paste across cells leaves the selection, history and content intact', async ({ page }) => {
  const root = await open(page, 'Table', '<table><tr><td>가나</td><td>다라</td></tr></table>');
  const before = await getHTML(page);
  await page.evaluate(() => window.harness.editors.a.setOptions({ maxLength: 4 }));
  await select(page, '나', '다');
  await paste(page, { html: '<p>사과</p><p>포도</p>' });
  expect(await getHTML(page)).toBe(before);
  expect(await page.evaluate(() => {
    const e = window.harness.editors.a;
    return [e.getSelectedText(), e.history.canUndo()];
  })).toEqual(['나\n다', false]);
  await paste(page, { text: '👩‍💻한' });
  await expect(root.locator('td')).toHaveText(['가👩‍💻', '라']);
  await undo(page);
  expect(await getHTML(page)).toBe(before);
});

test('a task label that looks like a checkbox stays literal on Markdown import', async ({ page }) => {
  const root = await open(page, 'TaskList', '');
  await page.evaluate(() => {
    const e = window.harness.editors.a as MarkdownEditorInstance;
    e.setMarkdown('- [x] [ ]\n- [ ] [x]');
  });
  expect(await root.locator('li').allTextContents()).toEqual(['[ ]', '[x]']);
  await expect(root.getByRole('checkbox').first()).toBeChecked();
  await expect(root.getByRole('checkbox').last()).not.toBeChecked();
});

test('a block paste at a task boundary leaves no second checkbox on the next item', async ({ page }) => {
  const root = await open(page, 'TaskList', '<ul><li data-checked="true">A</li><li>B</li></ul>');
  await caret(page, 'A');
  await paste(page, { html: '<p>C</p><p>D</p>' });
  expect(await root.locator('li').allTextContents()).toEqual(['A', 'B']);
  await expect(root.getByRole('checkbox')).toHaveCount(1);
  expect(await page.evaluate(() => window.harness.editors.a.getText())).toBe('A\nC\nD\nB');
});

test('GFM drops spans without shifting a value into a different column', async ({ page }) => {
  const root = await open(page, 'Table',
    '<table><tr><td colspan="2">A</td><td>B</td></tr>' +
    '<tr><td rowspan="2">C</td><td>D</td><td>E</td></tr><tr><td>F</td><td>G</td></tr></table>');
  await page.evaluate(() => {
    const editor = window.harness.editors.a as MarkdownEditorInstance;
    editor.setMarkdown(editor.getMarkdown());
  });
  expect(await root.locator('th').allTextContents()).toEqual(['A', '', 'B']);
  expect(await root.locator('td').allTextContents()).toEqual(['C', 'D', 'E', '', 'F', 'G']);
});

test('multi-cell paste charges only surviving separators and uses the whole budget', async ({ page }) => {
  const root = await open(page, 'Table', '<table><tr><td>AB</td><td>CD</td></tr></table>');
  for (const limit of [5, 6]) {
    await page.evaluate(n => window.harness.editors.a.setOptions({ maxLength: n }), limit);
    await select(page, 'B', 'C');
    await paste(page, { html: '<p>한👩‍💻</p><p>zz</p>' });
    expect(await root.locator('td').allTextContents()).toEqual([limit === 5 ? 'A한' : 'A한👩‍💻', 'D']);
    expect(await page.evaluate(() => window.harness.editors.a.getCharacterCount())).toBe(limit);
    await undo(page);
  }
});

test('a table clipped at any cell boundary keeps the caret in an editable paragraph', async ({ page }) => {
  const root = await open(page, 'Table', '');
  for (const limit of [3, 6, 9]) {
    await page.evaluate(n => {
      const editor = window.harness.editors.a;
      editor.setHTML('<p><br></p>');
      editor.setOptions({ maxLength: n });
      getSelection()!.collapse(editor.el!.firstChild, 0);
    }, limit);
    await paste(page, { html: '<table><tr><td>AB</td><td>CD</td></tr><tr><td>EF</td><td>GH</td></tr></table>' });
    expect(await page.evaluate(() => {
      const editor = window.harness.editors.a;
      return [editor.getCharacterCount(), editor.isActive('table')];
    })).toEqual([limit, true]);
    await page.evaluate(() => {
      const editor = window.harness.editors.a;
      editor.setOptions({ maxLength: 20 });
      editor.insertText('Z');
      editor.setHTML(editor.getHTML());
    });
    expect(await root.locator('td').last().innerHTML()).toBe('<p>Z</p>');
    expect(await page.evaluate(() => window.harness.editors.a.getCharacterCount())).toBe(limit + 1);
  }
});

test('empty tasks at the beginning and middle keep their state in Markdown', async ({ page }) => {
  const root = await open(page, 'TaskList', '<ul><li data-checked="true"><br></li>' +
    '<li data-checked="false"><br></li><li data-checked="true">과일</li></ul>');
  await page.evaluate(() => {
    const editor = window.harness.editors.a as MarkdownEditorInstance;
    editor.setMarkdown(editor.getMarkdown());
  });
  expect(await root.locator('input').evaluateAll(nodes => nodes.map(node => node.matches(':checked')))).toEqual([true, false, true]);
  expect(await root.locator('li').allTextContents()).toEqual(['', '', '과일']);
});

test('empty rows and sections at the end of a pasted table never receive typing', async ({ page }) => {
  const root = await open(page, 'Table', '');
  for (const body of [
    '<tr><td rowspan="2">ABC</td></tr><tr></tr>',
    '<thead><tr><th>ABC</th></tr></thead><tbody></tbody>',
  ]) {
    await page.evaluate(() => {
      const e = window.harness.editors.a;
      e.setHTML('<p><br></p>');
      getSelection()!.collapse(e.el!.firstChild, 0);
    });
    await paste(page, { html: '<table>' + body + '</table>' });
    await page.keyboard.insertText('Z');
    await expect(root.locator('td,th')).toHaveText('ABCZ');
  }
});

test('clipping a table removes spans past its end and preserves a new cell boundary', async ({ page }) => {
  const root = await open(page, 'Table', '');
  for (const content of ['<ul><li data-checked="true">한글</li></ul>', '<pre data-language="ts">한글</pre>']) {
    await page.evaluate(() => {
      const h = window.harness;
      const e = h.editors.a;
      e.setOptions({ extensions: [h.Table, h.TaskList, h.CodeHighlight], maxLength: 3 });
      e.setHTML('<p><br></p>');
      getSelection()!.collapse(e.el!.firstChild, 0);
    });
    await paste(page, {
      html: '<table><tr><td rowspan="2">AB</td><td>' + content + '</td></tr><tr><td>CD</td></tr></table>',
    });
    await expect(root.locator('[rowspan]')).toHaveCount(0);
    expect(await page.evaluate(() => {
      const e = window.harness.editors.a;
      const text = e.getText();
      e.setOptions({ maxLength: 20 });
      e.insertText('Z');
      return [text, e.getText()];
    })).toEqual(['AB\n', 'AB\nZ']);
    await caret(page, 'AB');
    expect(await page.evaluate(() => window.harness.editors.a.isActive('splitCell'))).toBe(false);
  }
});

test('clipping at an empty cell counts the separator exactly once', async ({ page }) => {
  const root = await open(page, 'Table', '<p><br></p>');
  await page.evaluate(() => {
    const e = window.harness.editors.a;
    e.setOptions({ maxLength: 4 });
    getSelection()!.collapse(e.el!.firstChild, 0);
  });
  await paste(page, { html: '<table><tr><td>AB</td><td></td><td>CD</td></tr></table>' });
  expect(await root.locator('td').allTextContents()).toEqual(['AB', '', '']);
  expect(await page.evaluate(() => window.harness.editors.a.getText())).toBe('AB\n\n');
});

test('a replaced flag cannot combine with the end of a multi-cell paste', async ({ page }) => {
  const root = await open(page, 'Table', '<table><tr><td>A🇷</td><td>CD</td></tr></table>');
  await page.evaluate(() => window.harness.editors.a.setOptions({ maxLength: 5 }));
  await select(page, '🇷', 'C');
  await paste(page, { html: '<p>12🇰X</p>' });
  expect(await root.locator('td').allTextContents()).toEqual(['A12', 'D']);
});

test('pasting a table places the caret after its final image or hard break', async ({ page }) => {
  const root = await open(page, 'Table', '');
  const url = await page.evaluate(() => {
    const h = window.harness;
    h.editors.a.setOptions({ extensions: [h.Table, h.Image] });
    return location.origin + '/fruit.png';
  });
  for (const tail of ['<img src="' + url + '">', '<br>']) {
    await page.evaluate(() => {
      const e = window.harness.editors.a;
      e.setHTML('<p><br></p>');
      getSelection()!.collapse(e.el!.firstChild, 0);
    });
    await paste(page, { html: '<table><tr><td>A' + tail + '</td></tr></table>' });
    await page.evaluate(() => window.harness.editors.a.insertText('Z'));
    expect(await root.locator('td p').evaluate(p => p.lastChild?.textContent)).toBe('Z');
    await expect(root.locator('td img,td br')).toHaveCount(1);
  }
});
