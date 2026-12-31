import { expect, test } from '@playwright/test';
import { caret, getHTML, paste, select, undo } from '../harness/helpers';
import { openBlock } from './fixtures';

test('pasting up to the start of a nested task retains the last allowed newline', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '');
  await page.evaluate(() => window.harness.editors.a.setOptions({ maxLength: 2 }));
  await paste(page, { html: '<ul><li data-checked="true">한<ul><li data-checked="false">👩‍💻</li></ul></li></ul>' });
  expect(await page.evaluate(() => {
    const editor = window.harness.editors.a;
    return [editor.getText(), editor.getCharacterCount()];
  })).toEqual(['한\n', 2]);
  await expect(root.locator('li li')).toHaveCount(1);
  await page.evaluate(() => {
    const editor = window.harness.editors.a;
    editor.setOptions({ maxLength: 3 });
    editor.insertText('글');
  });
  await expect(root.locator('li li')).toHaveText('글');
});

test('pasting at task boundaries uses the full limit without adding empty items', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '');
  await page.evaluate(() => window.harness.editors.a.setOptions({ maxLength: 9 }));
  const middle = '<ul><li>A</li><li data-checked="true">B</li><li>C</li></ul>';
  for (const [html, label, edge, expected] of [
    ['<ul><li data-checked="true">Apple</li></ul>', 'Apple', 'start', '한\n👩‍💻\nApple'],
    [middle, 'B', 'start', 'A\n한\n👩‍💻\nB\nC'],
    [middle, 'B', 'end', 'A\nB\n한\n👩‍💻\nC'],
  ] as const) {
    await page.evaluate(html => window.harness.editors.a.setHTML(html, { history: false }), html);
    const before = await getHTML(page);
    await caret(page, label, edge);
    await paste(page, { html: '<p>한</p><p>👩‍💻과일</p>' });
    expect(await page.evaluate(() => {
      const e = window.harness.editors.a;
      return [e.getText(), e.getCharacterCount()];
    })).toEqual([expected, 9]);
    await expect(root.getByRole('checkbox')).toBeChecked();
    await undo(page);
    expect(await getHTML(page)).toBe(before);
  }
});

test('inserting blocks at the start of an item keeps only the original empty siblings', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '');
  for (const attr of ['', ' data-checked="false"']) {
    await page.evaluate(attr => window.harness.editors.a.setHTML(
      '<ul><li data-checked="true"><br></li><li><br></li><li' + attr + '>Apple</li></ul>',
    ), attr);
    await caret(page, 'Apple', 'start');
    await page.evaluate(() => window.harness.editors.a.insertHTML('<p>one</p><p>two</p>'));
    await expect(root.locator('ul').first().locator('li')).toHaveText(['', '']);
    await expect(root.locator('ul').last().locator('li')).toHaveText(['Apple']);
    await expect(root.getByRole('checkbox').first()).toBeChecked();
    await expect(root.getByRole('checkbox')).toHaveCount(attr ? 2 : 1);
  }
  await undo(page);
  await root.evaluate(el => {
    getSelection()!.collapse(el.querySelector('ul'), 1);
    window.harness.editors.a.insertHTML('<p>one</p><p>two</p>');
  });
  await expect(root.locator('ul').first().locator('li')).toHaveText(['']);
  await expect(root.locator('ul').last().locator('li')).toHaveText(['', 'Apple']);
});

test('inserting blocks after a task preserves empty checked and unchecked siblings', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '<ul><li data-checked="true">First</li>' +
    '<li data-checked="false"><br></li><li data-checked="true"><br></li></ul>');
  const before = await getHTML(page);
  await caret(page, 'First');
  await page.evaluate(() => window.harness.editors.a.insertHTML('<p>one</p><p>two</p>'));
  await expect(root.locator('li')).toHaveText(['First', '', '']);
  await expect(root.locator('ul').last().getByRole('checkbox').first()).not.toBeChecked();
  await expect(root.locator('ul').last().getByRole('checkbox').last()).toBeChecked();
  await undo(page);
  expect(await getHTML(page)).toBe(before);
});

test('Firefox cell selections replace only the selected cells on paste and API edits', async ({ page, browserName }) => {
  test.skip(browserName !== 'firefox', 'Only Firefox supports multiple selection ranges');
  const root = await openBlock(page, 'Table', '<table><tr><td>aa</td><td>bb</td><td>cc</td></tr>' +
    '<tr><td>dd</td><td>ee</td><td>ff</td></tr></table>');
  const before = await getHTML(page);
  for (const action of ['replace', 'paste', 'html', 'blocks', 'image']) {
    await root.evaluate(el => {
      const editor = window.harness.editors.a;
      const { Table, Image } = window.harness;
      editor.setOptions({ extensions: [Table, Image], maxLength: 12 });
      const cells = el.querySelectorAll('td');
      const selection = getSelection()!;
      selection.removeAllRanges();
      for (const index of [0, 1, 3, 4]) {
        const range = new Range();
        range.selectNode(cells[index]);
        selection.addRange(range);
      }
    });
    expect(await page.evaluate(() => window.harness.editors.a.getSelectedText())).toBe('aa\nbb\ndd\nee');
    if (action === 'replace') await page.evaluate(() => window.harness.editors.a.replaceSelection('한글'));
    else if (action === 'html') await paste(page, { html: '<p>한글</p>' });
    else if (action === 'blocks') await page.evaluate(() => window.harness.editors.a.insertHTML('<p>한</p><p>글</p>'));
    else if (action === 'image') {
      await root.evaluate(async el => {
        const png = await new Promise<Blob>(resolve => document.createElement('canvas').toBlob(data => resolve(data!)));
        const data = new DataTransfer();
        data.items.add(new File([png], 'image.png', { type: 'image/png' }));
        const event = new ClipboardEvent('paste', { cancelable: true });
        Object.defineProperty(event, 'clipboardData', { value: data });
        el.dispatchEvent(event);
      });
      await expect(root.locator('td').first().locator('img')).toHaveCount(1);
    }
    else await paste(page, { text: '한글👩‍💻과일' });
    const first = action === 'image' ? '' : action === 'paste' ? '한글👩‍💻' : '한글';
    expect(await root.locator('td').allTextContents()).toEqual([first, '', 'cc', '', '', 'ff']);
    if (action === 'blocks') await expect(root.locator('td').first().locator('p')).toHaveText(['한', '글']);
    await undo(page);
    expect(await getHTML(page)).toBe(before);
  }
});

test('native copy between editors preserves tasks, spans, code language and intentional breaks', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '', 'markdown');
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
  const root = await openBlock(page, 'Table', '<table><tr><td rowspan="2">A</td></tr><tr></tr></table>', 'markdown');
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
  const root = await openBlock(page, 'Table', '<table><tr><td>가나</td><td>다라</td></tr></table>', 'markdown');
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

test('multi-cell paste charges only surviving separators and uses the whole budget', async ({ page }) => {
  const root = await openBlock(page, 'Table', '<table><tr><td>AB</td><td>CD</td></tr></table>', 'markdown');
  for (const limit of [5, 6]) {
    await page.evaluate(n => window.harness.editors.a.setOptions({ maxLength: n }), limit);
    await select(page, 'B', 'C');
    await paste(page, { html: '<p>한👩‍💻</p><p>zz</p>' });
    expect(await root.locator('td').allTextContents()).toEqual([limit === 5 ? 'A한' : 'A한👩‍💻', 'D']);
    expect(await page.evaluate(() => window.harness.editors.a.getCharacterCount())).toBe(limit);
    await undo(page);
  }
});

test('clipping at a block boundary keeps one newline and a usable caret', async ({ page }) => {
  await openBlock(page, 'Table', '');
  await page.evaluate(() => {
    const { editors: { a }, Table, TaskList } = window.harness;
    a.setOptions({ extensions: [Table, TaskList] });
  });
  for (const empty of [
    '<table></table>', '<table><tbody></tbody></table>', '<table><tr></tr></table>',
    '<ul></ul>', '<ol> </ol>', '<ul><li>나</li></ul>', '<p>나</p>',
  ]) {
    await page.evaluate(() => {
      const a = window.harness.editors.a;
      a.setOptions({ maxLength: 2 });
      a.setHTML('<p><br></p>', { history: false });
      getSelection()!.collapse(a.el!.firstChild, 0);
    });
    await paste(page, { html: '<p>가</p>' + empty + '<p>나</p>' });
    expect(await page.evaluate(() => {
      const e = window.harness.editors.a;
      e.setOptions({ maxLength: 3 });
      return [e.getText(), e.getCharacterCount()];
    }), empty).toEqual(['가\n', 2]);
    await page.evaluate(() => window.harness.editors.a.insertText('글'));
    expect(await page.evaluate(() => window.harness.editors.a.getText()), empty).toBe('가\n글');
    await undo(page);
    await page.keyboard.insertText('글');
    expect(await page.evaluate(() => window.harness.editors.a.getText()), empty).toBe('가\n글');
  }
});

test('a table clipped at any cell boundary keeps the caret in an editable paragraph', async ({ page }) => {
  const root = await openBlock(page, 'Table', '', 'markdown');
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

test('empty rows and sections at the end of a pasted table never receive typing', async ({ page }) => {
  const root = await openBlock(page, 'Table', '', 'markdown');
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
  const root = await openBlock(page, 'Table', '', 'markdown');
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
  const root = await openBlock(page, 'Table', '<p><br></p>', 'markdown');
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
  const root = await openBlock(page, 'Table', '<table><tr><td>A🇷</td><td>CD</td></tr></table>', 'markdown');
  await page.evaluate(() => window.harness.editors.a.setOptions({ maxLength: 5 }));
  await select(page, '🇷', 'C');
  await paste(page, { html: '<p>12🇰X</p>' });
  expect(await root.locator('td').allTextContents()).toEqual(['A12', 'D']);
});

test('pasting a table places the caret after its final image or hard break', async ({ page }) => {
  const root = await openBlock(page, 'Table', '', 'markdown');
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
