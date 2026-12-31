import { expect, test } from '@playwright/test';
import { caret, execute, getHTML, getJSON, openHarness, paste, redo, redoKey, select, undo, undoKey } from '../harness/helpers';
import { openBlock } from './fixtures';

const tasks = '<ul><li data-checked="true">First</li><li data-checked="false">Second</li></ul>';

test('numbered tasks keep their list, checked state and order on HTML import and paste', async ({ page }) => {
  const numbered = '<ol><li data-checked="true">First</li><li data-checked="false">Second</li></ol>';
  const root = await openBlock(page, 'TaskList', numbered);
  const original = await getHTML(page);
  expect(original).toContain('<ol>');
  await page.evaluate(() => window.harness.editors.a.clearContent());
  await paste(page, { html: original });
  expect(await getHTML(page)).toBe(original);
  expect((await getJSON(page)).content[0]).toMatchObject({
    type: 'orderedList',
    content: [{ type: 'taskItem', attrs: { checked: true } }, { type: 'taskItem', attrs: { checked: false } }],
  });
  await caret(page, 'First');
  await page.keyboard.press('Enter');
  await expect(root.locator('ol > li')).toHaveText(['First', '', 'Second']);
  await expect(root.getByRole('checkbox').nth(1)).not.toBeChecked();
  await undo(page);
  expect(await getHTML(page)).toBe(original);
});

test('TaskList alone does not enable ordinary list typing shortcuts', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '<p>Apple</p><p>Pear</p>');
  await caret(page, 'Apple', 'start');
  await page.keyboard.type('1. ');
  await caret(page, 'Pear', 'start');
  await page.keyboard.type('- ');
  await expect(root.locator('p')).toHaveText(['1. Apple', '- Pear']);
});

test('undo and redo preserve edits to nested tasks and their siblings', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '<ul><li data-checked="false">Parent' + tasks + '</li></ul>');
  for (const text of ['First', 'Parent', 'Second']) {
    await caret(page, text);
    const before = await root.innerHTML();
    await page.evaluate(() => window.harness.editors.a.insertText('🍐 & <'));
    const after = await root.innerHTML();
    expect(after).not.toBe(before);
    await undo(page);
    expect(await root.innerHTML()).toBe(before);
    await redo(page);
    expect(await root.innerHTML()).toBe(after);
  }
});

test('undo sees edits made while the task extension was disabled', async ({ page }) => {
  await openBlock(page, 'TaskList', tasks + '<p>Other</p>');
  await caret(page, 'First');
  await page.evaluate(() => {
    const { editors: { a }, extensions, TaskList } = window.harness;
    a.insertText('1');
    a.setOptions({ extensions });
    a.change(() => (a.el!.querySelector('li')!.firstChild as Text).appendData('2'));
    a.setOptions({ extensions: [...extensions, TaskList] });
  });
  await caret(page, 'Other');
  await page.evaluate(() => window.harness.editors.a.insertText('!'));
  const before = await getHTML(page);
  await caret(page, 'First12');
  await page.evaluate(() => window.harness.editors.a.insertText('!'));
  await undo(page);
  expect(await getHTML(page)).toBe(before);
});

test('focusing a document that starts with a task puts input inside the first item', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', tasks);
  await page.keyboard.type('A');
  await expect(root.locator('li')).toHaveText(['AFirst', 'Second']);
  await expect(root.getByRole('checkbox').first()).toBeChecked();
  await caret(page, 'Second');
  await page.evaluate(() => window.harness.editors.a.focus());
  await page.keyboard.type('B');
  await expect(root.locator('li')).toHaveText(['AFirst', 'SecondB']);
});

test('a focused checkbox has the task name and toggles its own item, independent of the caret', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', tasks);
  await caret(page, 'First');
  const boxes = root.getByRole('checkbox');
  const checked = () => page.evaluate(() => window.harness.editors.a.isActive('toggleTaskChecked'));
  await boxes.last().focus();
  expect(await checked()).toBe(false);
  await page.keyboard.press('ControlOrMeta+Enter');
  await expect(boxes.first()).toBeChecked();
  await expect(boxes.last()).toBeChecked();
  await expect(boxes.last()).toBeFocused();
  expect(await checked()).toBe(true);
  await page.keyboard.press('Space');
  await expect(boxes.last()).not.toBeChecked();
  expect(await checked()).toBe(false);
  await boxes.first().focus();
  expect(await checked()).toBe(true);
  await page.locator('#toggle').focus();
  expect(await checked()).toBe(false);
  await caret(page, 'Second');
  await page.keyboard.insertText(' item');
  await expect(boxes.last()).toHaveAccessibleName('Second item');
  expect(await getHTML(page)).not.toContain('aria-labelledby');
  await page.keyboard.press('ControlOrMeta+Enter');
  await expect(boxes.last()).toBeChecked();
  await undoKey(page);
  await expect(boxes.last()).not.toBeChecked();
  await expect(boxes.last()).toHaveAccessibleName('Second item');
});

test('live and saved checkbox names track edits to their own task, excluding nested items', async ({ page }) => {
  await openHarness(page);
  await page.evaluate(() => {
    const { editors: { a }, TaskList, Image, extensions } = window.harness;
    a.setOptions({ extensions: [TaskList, Image, ...extensions] });
    a.setHTML('<ul><li data-checked="true">Tea &amp; coffee<ul><li data-checked="false">Next</li></ul></li>' +
      '<li data-checked="false"><p><strong><img src="' + location.origin + '/fruit.png" alt="Apple"></strong></p></li></ul>');
    a.focus();
  });
  const live = page.locator('.editor-a').getByRole('checkbox');
  await expect(live.first()).toHaveAccessibleName('Tea & coffee');
  await caret(page, 'coffee');
  await page.keyboard.insertText(' beans');
  await expect(live.first()).toHaveAccessibleName('Tea & coffee beans');
  await page.evaluate(() => window.harness.editors.a.insertText('!'));
  await expect(live.first()).toHaveAccessibleName('Tea & coffee beans!');
  await undo(page);
  await expect(live.first()).toHaveAccessibleName('Tea & coffee beans');
  await caret(page, 'Next');
  await page.keyboard.insertText(' task');
  await expect(live.first()).toHaveAccessibleName('Tea & coffee beans');
  await expect(live.nth(1)).toHaveAccessibleName('Next task');
  await expect(live.last()).toHaveAccessibleName('Apple');
  await page.evaluate(() => {
    const { editors: { a }, toHTML } = window.harness;
    for (const html of [a.getHTML(), toHTML(a.el!, a.extensions)]) {
      const result = document.createElement('section');
      result.className = 'saved';
      result.innerHTML = html;
      document.body.append(result);
    }
  });
  const boxes = page.locator('.saved').getByRole('checkbox');
  await expect(boxes).toHaveCount(6);
  for (const index of [0, 3]) {
    await expect(boxes.nth(index)).toHaveAccessibleName('Tea & coffee beans');
    await expect(boxes.nth(index + 1)).toHaveAccessibleName('Next task');
    await expect(boxes.nth(index + 2)).toHaveAccessibleName('Apple');
  }
});

test('task text starts after the checkbox on an empty paragraph and after Home', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '<p><br></p>');
  await root.click();
  await execute(page, 'toggleTaskList');
  await page.keyboard.insertText('First');
  await root.locator('li').evaluate(item => getSelection()!.collapse(item, 0));
  await page.keyboard.insertText('A');
  expect(await root.locator('li').evaluate(item => item.firstChild instanceof HTMLInputElement)).toBe(true);
  expect(await page.evaluate(() => window.harness.editors.a.getText())).toBe('AFirst');
});

test('the space shortcut converts a bullet to a task in a separate undo step', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '<p><br></p>');
  await page.evaluate(() => {
    const h = window.harness;
    h.editors.a.setOptions({ extensions: [...h.extensions, h.TaskList] });
  });
  await root.click();
  await page.keyboard.type('- [ ] ');
  const box = root.getByRole('checkbox');
  await expect(box).not.toBeChecked();
  await undoKey(page);
  await expect(box).toHaveCount(0);
  await expect(root.locator('li')).toHaveText('[ ]');
  await redoKey(page);
  await expect(box).not.toBeChecked();
});

test('a task shortcut works in a list paragraph and a cell, without changing a parent task', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '<ol><li><p>Fruit</p><p>Notes</p></li><li>Tea</li></ol>');
  await caret(page, 'Notes', 'start');
  await page.keyboard.type('[ ] ');
  await expect(root.getByRole('checkbox')).toHaveCount(0);
  await expect(root.locator('li > p').last()).toHaveText('[ ] Notes');
  await caret(page, 'Fruit', 'start');
  await page.keyboard.type('[x] Buy ');
  await expect(root.locator('ol > li > input')).toBeChecked();
  await expect(root.locator('li > p')).toHaveText(['Buy Fruit', '[ ] Notes']);
  await caret(page, 'Tea', 'start');
  await page.keyboard.type('[ ] ');
  await expect(root.locator('ol > li > input').last()).not.toBeChecked();
  await expect(root.locator('ol > li').last()).toHaveText('Tea');

  await page.evaluate(() => {
    const { editors: { a }, TaskList, Table } = window.harness;
    a.setOptions({ extensions: [Table, TaskList] });
    a.setHTML('<ul><li data-checked="false">Outer<table><tr><td></td><td>Pear</td></tr></table></li></ul>');
  });
  await root.locator('td p').first().evaluate(p => getSelection()!.collapse(p, 0));
  await page.keyboard.type('[x] ');
  await expect(root.locator('td li > input')).toBeChecked();
  await expect(root.getByRole('checkbox').first()).not.toBeChecked();
  await undoKey(page);
  await expect(root.locator('td')).toHaveText(['[x]', 'Pear']);
  await expect(root.getByRole('checkbox')).toHaveCount(1);
  await redoKey(page);
  await page.keyboard.type('Apple');
  await expect(root.locator('td')).toHaveText(['Apple', 'Pear']);
});

test('forward Delete keeps the next task text, removes its checkbox, and undoes in one step', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', tasks);
  for (const prefix of ['<ul><li data-checked="true">First</li>', '<ul><li>First</li>', '<p>First</p><ul>']) {
    await page.evaluate(start => {
      const editor = window.harness.editors.a;
      editor.setHTML(start + '<li data-checked="false">Second</li></ul>', { history: false });
    }, prefix);
    const before = await getHTML(page);
    await caret(page, 'First');
    await page.keyboard.press('Delete');
    await expect(root).toHaveText('FirstSecond');
    await expect(root.getByRole('checkbox')).toHaveCount(prefix.includes('data-checked') ? 1 : 0);
    await undoKey(page);
    expect(await getHTML(page)).toBe(before);
  }
});

test('splitting a task containing a paragraph creates one line, and lifting keeps only its content', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '<ul><li data-checked="true"><p>First</p></li></ul>');
  await caret(page, 'First');
  await page.keyboard.press('Enter');
  await page.keyboard.insertText('Next');
  expect(await page.evaluate(() => window.harness.editors.a.getText())).toBe('First\nNext');
  await expect(root.getByRole('checkbox').last()).not.toBeChecked();
  await caret(page, 'Next', 'start');
  await page.keyboard.press('Backspace');
  await caret(page, 'First');
  await execute(page, 'toggleTaskList');
  expect(await getHTML(page)).toBe('<p>First</p><p>Next</p>');
});

test('splitting a formatted task keeps the caret inside its text block without extra lines', async ({ page }) => {
  await openHarness(page, '/tests/harness/?taskList');
  for (const body of [
    '<h2>abc</h2>', '<blockquote>abc</blockquote>', '<aside>abc</aside>', '<blockquote><p>abc</p></blockquote>',
  ]) {
    for (const at of [0, 1, 3]) {
      await page.evaluate(body => window.harness.editors.a.setHTML(
        '<ol><li data-checked="true">' + body + '</li></ol>', { history: false },
      ), body);
      await caret(page, 'abc', at);
      await page.keyboard.press('Enter');
      await page.keyboard.insertText('Z');
      const expected = 'abc'.slice(0, at) + '\nZ' + 'abc'.slice(at);
      expect(await page.evaluate(() => {
        const editor = window.harness.editors.a;
        return [editor.getText(), editor.getCharacterCount()];
      }), body).toEqual([expected, 5]);
    }
  }
});

test('Enter inside a code block adds a line without splitting its task', async ({ page }) => {
  await openHarness(page);
  await page.evaluate(() => {
    const { editors: { a }, TaskList, CodeHighlight } = window.harness;
    a.setOptions({ extensions: [TaskList, CodeHighlight] });
    a.setHTML('<ul><li data-checked="true"><pre>firstsecond</pre></li></ul>');
  });
  await caret(page, 'first');
  await page.keyboard.press('Enter');
  const root = page.locator('.editor-a');
  await expect(root.getByRole('checkbox')).toBeChecked();
  expect(await root.locator('pre').allTextContents()).toEqual(['first\nsecond']);
  await undo(page);
  expect(await root.locator('pre').allTextContents()).toEqual(['firstsecond']);
});

test('editing a table inside a task keeps the outer task and grid intact', async ({ page }) => {
  await openHarness(page);
  await page.evaluate(() => {
    const { editors: { a }, TaskList, Table } = window.harness;
    a.setOptions({ extensions: [TaskList, Table] });
    a.setHTML('<ul><li data-checked="true"><table><tr><td>Apple pie</td><td>Tea</td></tr></table></li></ul>');
  });
  const root = page.locator('.editor-a');
  const before = await getHTML(page);
  await caret(page, 'Apple');
  await page.keyboard.press('Enter');
  await expect(root.locator('li > table')).toHaveCount(1);
  await expect(root.locator('td:first-child p')).toHaveText(['Apple', 'pie']);
  await expect(root.getByRole('checkbox')).toBeChecked();
  await undo(page);
  expect(await getHTML(page)).toBe(before);
  await caret(page, 'Apple', 'start');
  await page.keyboard.press('Backspace');
  expect(await getHTML(page)).toBe(before);
});

test('Enter after a parent task leaves nested tasks intact and puts typing in the new task', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '<ul><li data-checked="true">Parent' +
    '<ul><li data-checked="true">Child</li><li>Bullet</li></ul></li></ul>');
  await caret(page, 'Parent');
  await page.keyboard.press('Enter');
  await page.keyboard.insertText('Next');
  await expect(root.locator('ul ul li')).toHaveText(['Child', 'Bullet']);
  await expect(root.locator(':scope > ul > li').last()).toHaveText('Next');
  await expect(root.locator('ul ul input')).toBeChecked();
  await caret(page, 'Bullet');
  await execute(page, 'toggleTaskChecked');
  await expect(root.locator(':scope > ul > li > input').first()).toBeChecked();
});

test('Enter after a formatted parent keeps its nested list attached to that parent', async ({ page }) => {
  await openHarness(page);
  const rows = page.locator('.editor-a > ul > li');
  for (const label of ['<p>Parent</p>', '<strong>Parent</strong>', '<p><em>Parent</em></p>']) {
    await page.evaluate(label => {
      const { editors: { a }, TaskList, extensions } = window.harness;
      a.setOptions({ extensions: [TaskList, ...extensions] });
      a.setHTML('<ul><li data-checked="true">' + label +
        '<ul><li data-checked="true">Child</li></ul></li></ul>', { history: false });
    }, label);
    const before = await getHTML(page);
    await caret(page, 'Parent');
    await page.keyboard.press('Enter');
    await page.keyboard.insertText('Next');
    expect(await rows.allTextContents(), label).toEqual(['ParentChild', 'Next']);
    await expect(rows.first().locator('li input')).toBeChecked();
    await expect(rows.last().getByRole('checkbox')).not.toBeChecked();
    await undo(page);
    await undo(page);
    expect(await getHTML(page)).toBe(before);
  }
});

test('Enter across tasks keeps the unselected text and starts an unchecked task in either direction', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '<ul><li data-checked="true">Buy apples</li>' +
    '<li data-checked="false">Wash fruit</li><li data-checked="true">Bake pie</li></ul>');
  const before = await getHTML(page);
  for (const backward of [false, true]) {
    const start = { text: 'Buy', at: 'end' } as const;
    const end = { text: 'pie', at: 'start' } as const;
    await select(page, backward ? end : start, backward ? start : end);
    await page.keyboard.press('Enter');
    await expect(root.locator('li')).toHaveText(['Buy', 'pie']);
    await expect(root.getByRole('checkbox').first()).toBeChecked();
    await expect(root.getByRole('checkbox').last()).not.toBeChecked();
    await page.keyboard.insertText('Apple ');
    await expect(root.locator('li').last()).toHaveText('Apple pie');
    await undo(page);
    await undo(page);
    expect(await getHTML(page)).toBe(before);
  }
});

test('composition, read-only mode and removing TaskList never toggle a stale checkbox', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', tasks);
  await caret(page, 'First');
  const box = root.getByRole('checkbox').first();
  const before = await getHTML(page);
  await root.evaluate(el => el.dispatchEvent(new CompositionEvent('compositionstart')));
  await box.click();
  await execute(page, 'toggleTaskChecked');
  await expect(box).toBeChecked();
  await root.evaluate(el => el.dispatchEvent(new CompositionEvent('compositionend')));
  await page.evaluate(() => window.harness.editors.a.setEditable(false));
  await box.focus();
  await page.keyboard.press('Space');
  await execute(page, 'toggleTaskChecked');
  expect(await getHTML(page)).toBe(before);
  await page.evaluate(() => {
    const h = window.harness;
    h.editors.a.setEditable(true);
    h.editors.a.setOptions({ extensions: h.extensions });
  });
  expect(await getHTML(page)).toBe('<ul><li>First</li><li>Second</li></ul>');
  await page.evaluate(() => {
    const h = window.harness;
    h.editors.a.setOptions({ extensions: [...h.extensions, h.TaskList] });
  });
  await caret(page, 'First');
  await execute(page, 'toggleTaskList');
  await box.click();
  await expect(box).toBeChecked();
});

test('pasting a web checklist keeps the checked state and only safe input attributes', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '<p><br></p>');
  await root.click();
  await paste(page, { html: '<ul><li><input type="checkbox" disabled checked onclick="bad()">Done</li>' +
    '<li><p><input type="checkbox" name="extra">Next</p></li></ul>' });
  const boxes = root.getByRole('checkbox');
  await expect(boxes.first()).toBeChecked();
  await expect(boxes.last()).not.toBeChecked();
  expect(await getHTML(page)).not.toMatch(/name=|onclick|disabled/);
  await boxes.last().click();
  await expect(boxes.last()).toBeChecked();
});

test('TaskList alone converts a selection, checks one item, and restores the state', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '<p>사과</p><p>포도</p>', 'markdown');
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
  const root = await openBlock(page, 'TaskList', '<ul><li data-checked="true">Done</li></ul>', 'markdown');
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
  const root = await openBlock(page, 'TaskList', '<p><br></p>', 'markdown');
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
  const root = await openBlock(page, 'TaskList', '<ul><li data-checked="true">One</li><li>Two</li></ul>', 'markdown');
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

test('empty task and table block placeholders without adding checkbox characters', async ({ page }) => {
  await openBlock(page, 'TaskList', '<ul><li data-checked="false"><br></li></ul>', 'markdown');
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

test('a task with a block inside does not count the checkbox as another line', async ({ page }) => {
  await openBlock(page, 'TaskList', '<ul><li data-checked="false"><p>👩‍💻</p></li></ul>', 'markdown');
  expect(await page.evaluate(() => {
    const editor = window.harness.editors.a;
    return [editor.getText(), editor.getCharacterCount()];
  })).toEqual(['👩‍💻', 1]);
});

test('a block paste at a task boundary leaves no second checkbox on the next item', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '<ul><li data-checked="true">A</li><li>B</li></ul>', 'markdown');
  await caret(page, 'A');
  await paste(page, { html: '<p>C</p><p>D</p>' });
  expect(await root.locator('li').allTextContents()).toEqual(['A', 'B']);
  await expect(root.getByRole('checkbox')).toHaveCount(1);
  expect(await page.evaluate(() => window.harness.editors.a.getText())).toBe('A\nC\nD\nB');
});
