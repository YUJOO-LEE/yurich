import { expect, test } from '@playwright/test';
import type { MarkdownEditorInstance } from '../../src';
import { openHarness } from '../helpers';
import { openBlock } from './fixtures';

test('table Markdown keeps a valid header when cells are merged and pipes occur in a label', async ({ page }) => {
  const root = await openBlock(page, 'Table',
    '<table><tr><td colspan="2">A|B</td></tr><tr><td>C</td><td>D</td></tr></table>', 'markdown');
  await page.evaluate(() => {
    const editor = window.harness.editors.a as MarkdownEditorInstance;
    editor.setMarkdown(editor.getMarkdown());
  });
  await expect(root.locator('th')).toHaveText(['A|B', '']);
  await expect(root.locator('td')).toHaveText(['C', 'D']);
});

test('empty tasks and code hard breaks survive Markdown export', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '<ul><li data-checked="true"><br></li></ul>', 'markdown');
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

test('a task label that looks like a checkbox stays literal on Markdown import', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '', 'markdown');
  await page.evaluate(() => {
    const e = window.harness.editors.a as MarkdownEditorInstance;
    e.setMarkdown('- [x] [ ]\n- [ ] [x]');
  });
  expect(await root.locator('li').allTextContents()).toEqual(['[ ]', '[x]']);
  await expect(root.getByRole('checkbox').first()).toBeChecked();
  await expect(root.getByRole('checkbox').last()).not.toBeChecked();
});

test('GFM drops spans without shifting a value into a different column', async ({ page }) => {
  const root = await openBlock(page, 'Table',
    '<table><tr><td colspan="2">A</td><td>B</td></tr>' +
    '<tr><td rowspan="2">C</td><td>D</td><td>E</td></tr><tr><td>F</td><td>G</td></tr></table>', 'markdown');
  await page.evaluate(() => {
    const editor = window.harness.editors.a as MarkdownEditorInstance;
    editor.setMarkdown(editor.getMarkdown());
  });
  expect(await root.locator('th').allTextContents()).toEqual(['A', '', 'B']);
  expect(await root.locator('td').allTextContents()).toEqual(['C', 'D', 'E', '', 'F', 'G']);
});

test('empty tasks at the beginning and middle keep their state in Markdown', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '<ul><li data-checked="true"><br></li>' +
    '<li data-checked="false"><br></li><li data-checked="true">과일</li></ul>', 'markdown');
  await page.evaluate(() => {
    const editor = window.harness.editors.a as MarkdownEditorInstance;
    editor.setMarkdown(editor.getMarkdown());
  });
  expect(await root.locator('input').evaluateAll(nodes => nodes.map(node => node.matches(':checked')))).toEqual([true, false, true]);
  expect(await root.locator('li').allTextContents()).toEqual(['', '', '과일']);
});
