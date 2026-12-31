import { expect, test } from '@playwright/test';
import { caret, getHTML, paste, select, undo } from '../helpers';
import { openBlock } from './fixtures';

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
