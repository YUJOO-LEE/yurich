import { expect, test } from '@playwright/test';
import { caret, execute, getHTML, getJSON, openHarness, paste, redo, redoKey, select, undo, undoKey } from '../helpers';
import { openBlock } from './fixtures';

const tasks = '<ul><li data-checked="true">First</li><li data-checked="false">Second</li></ul>';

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

test('saved checkboxes get their accessible name from the visible task, excluding nested items', async ({ page }) => {
  await openHarness(page);
  await page.evaluate(() => {
    const { editors: { a }, toHTML, TaskList, Image, extensions } = window.harness;
    a.setOptions({ extensions: [TaskList, Image, ...extensions] });
    a.setHTML('<ul><li data-checked="true">Tea &amp; coffee<ul><li data-checked="false">Next</li></ul></li>' +
      '<li data-checked="false"><p><strong><img src="' + location.origin + '/fruit.png" alt="Apple"></strong></p></li></ul>');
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
    await expect(boxes.nth(index)).toHaveAccessibleName('Tea & coffee');
    await expect(boxes.nth(index + 1)).toHaveAccessibleName('Next');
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
