import { expect, test } from '@playwright/test';
import type { MarkdownEditorInstance } from '../../src';
import { caret, openHarness, undo } from '../harness/helpers';
import { openBlock } from '../extensions/fixtures';

test('TaskList alone preserves numbered and nested tasks when saving Markdown', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '', 'markdown');
  const markdown = () => page.evaluate(() => (window.harness.editors.a as MarkdownEditorInstance).getMarkdown());
  for (const source of ['1. [x] 사과\n2. [ ] 포도', '- [ ] 과일\n  1. [x] 사과\n  2. [ ] 포도']) {
    await page.evaluate(source => {
      const editor = window.harness.editors.a as MarkdownEditorInstance;
      editor.setMarkdown(source);
      editor.setMarkdown(editor.getMarkdown());
    }, source);
    expect(await markdown()).toBe(source);
    const first = root.locator('ol').getByRole('checkbox').first();
    await expect(first).toBeChecked();
    await first.click();
    expect(await markdown()).toBe(source.replace('[x]', '[ ]'));
    await undo(page);
    expect(await markdown()).toBe(source);
  }
});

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

test('table Markdown keeps literal backslashes before pipes in inline code', async ({ page }) => {
  await openHarness(page, '/tests/harness/?markdown');
  const values = ['a|b', 'a\\|b', 'a\\\\|b', 'a\\\\\\|b', 'a\\|b\\|c', 'end\\|'];
  await page.evaluate(values => {
    const { editors: { a }, extensions, Table } = window.harness;
    const editor = a as MarkdownEditorInstance;
    editor.setOptions({ extensions: [...extensions, Table] });
    editor.setHTML('<table><tr>' + values.map(value => '<td><code>' + value + '</code></td>').join('') +
      '</tr><tr><td>plain\\|text</td><td><strong><code>one\\|two</code></strong></td></tr></table>');
    for (let i = 0; i < 2; i++) editor.setMarkdown(editor.getMarkdown());
  }, values);
  const root = page.locator('.editor-a');
  expect(await root.locator('th').allTextContents()).toEqual(values);
  await expect(root.locator('th:first-child code')).toHaveText('a|b');
  await expect(root.locator('th:nth-child(2) code')).toHaveText(['a\\', 'b']);
  await expect(root.locator('th:nth-child(3) code')).toHaveText('a\\\\|b');
  await expect(root.locator('td').first()).toHaveText('plain\\|text');
  await expect(root.locator('td strong')).toHaveText('one\\|two');
});

test('table Markdown flattens blocks without adding language names or block markers to cell text', async ({ page }) => {
  await openHarness(page, '/tests/harness/?markdown');
  const cells = await page.evaluate(() => {
    const { editors: { a }, extensions, Table, CodeHighlight, TaskList } = window.harness;
    const editor = a as MarkdownEditorInstance;
    editor.setOptions({ extensions: [...extensions, Table, CodeHighlight, TaskList] });
    editor.setHTML('<table><tr><th><h2>제목</h2><blockquote>설명</blockquote></th>' +
      '<th><p>앞</p><pre data-language="ts">const a = 1;<br>const b = `a\\|b`;</pre><p>뒤</p></th></tr>' +
      '<tr><td><pre data-language="python">print(1)\n</pre></td>' +
      '<td><ul><li>시작</li><li data-checked="true"><strong>끝</strong></li></ul></td></tr></table>');
    for (let i = 0; i < 2; i++) editor.setMarkdown(editor.getMarkdown());
    return Array.from(editor.el!.querySelectorAll('th,td'), cell => cell.textContent);
  });
  expect(cells).toEqual(['제목 설명', '앞 const a = 1; const b = `a\\|b`; 뒤', 'print(1)', '시작 [x] 끝']);
  await expect(page.locator('.editor-a td code')).toHaveText('print(1)');
  await expect(page.locator('.editor-a td strong')).toHaveText('끝');
});

test('Enter at the end of formatted code survives Markdown round trips exactly once', async ({ page }) => {
  await openHarness(page, '/tests/harness/?markdown');
  for (const tag of ['code', 'strong']) {
    await page.evaluate(tag => {
      const { editors: { a }, extensions, CodeHighlight } = window.harness;
      a.setOptions({ extensions: [CodeHighlight, ...extensions] });
      a.setHTML(`<pre data-language="ts"><${tag}>한글</${tag}></pre>`);
    }, tag);
    await caret(page, '한글');
    await page.keyboard.press('Enter');
    expect(await page.evaluate(() => {
      const editor = window.harness.editors.a as MarkdownEditorInstance;
      const text = editor.getText();
      editor.setMarkdown(editor.getMarkdown());
      return [text, editor.getText(), editor.getCharacterCount()];
    })).toEqual(['한글\n', '한글\n', 3]);
  }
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

test('a task without a label keeps its child tasks through Markdown', async ({ page }) => {
  const root = await openBlock(page, 'TaskList', '<ul><li data-checked="true"><ul>' +
    '<li data-checked="false">사과</li><li data-checked="true">포도</li></ul></li></ul>', 'markdown');
  await page.evaluate(() => {
    const editor = window.harness.editors.a as MarkdownEditorInstance;
    editor.setMarkdown(editor.getMarkdown());
  });
  await expect(root.locator('li li')).toHaveText(['사과', '포도']);
  await expect(root.locator('li[data-checked=true] > ul > li[data-checked=false]')).toHaveText('사과');
});

test('code fences keep blank lines stable across repeated Markdown saves', async ({ page }) => {
  await openBlock(page, 'CodeHighlight', '', 'markdown');
  for (const [source, expected] of [['<br>', ''], ['abc\n<br>', 'abc\n'], ['abc<br><br>', 'abc\n'], ['abc\n\n<br>', 'abc\n\n']]) {
    const texts = await page.evaluate(source => {
      const e = window.harness.editors.a as MarkdownEditorInstance;
      e.setHTML('<pre data-language="ts">' + source + '</pre>');
      return Array.from({ length: 3 }, () => {
        e.setMarkdown(e.getMarkdown());
        return e.getText();
      });
    }, source);
    expect(texts, source).toEqual([expected, expected, expected]);
  }
});
