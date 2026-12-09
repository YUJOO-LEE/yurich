import { expect, test } from '@playwright/test';
import type { MarkdownEditorInstance } from '../src';
import { getHTML, openHarness } from './helpers';

test.beforeEach(async ({ page }) => {
  await openHarness(page, '/tests/harness/?markdown');
});

test('Markdown round trips supported formatting through the editable DOM', async ({ page }) => {
  const markdown = [
    '## 제목',
    '',
    '**굵게**와 *기울임꼴*, ~~취소선~~, [링크](https://example.com).\\',
    '다음 줄은 `` `code` ``.',
    '',
    '- 바깥',
    '  1. 안쪽',
    '  2. 둘째',
    '',
    '> 인용',
    '>',
    '> 두 번째 문단',
    '',
    '````',
    '```',
    '````',
  ].join('\n');
  const result = await page.evaluate(source => {
    const editor = window.harness.editors.a as MarkdownEditorInstance;
    editor.setMarkdown(source, { history: false });
    const html = editor.getHTML();
    const markdown = editor.getMarkdown();
    editor.setMarkdown(markdown, { history: false });
    return { html, markdown, roundTrip: editor.getHTML() };
  }, markdown);

  expect(result.html).toContain('<h2>제목</h2>');
  expect(result.html).toContain('<strong>굵게</strong>와 <em>기울임꼴</em>, <s>취소선</s>');
  expect(result.html).toContain('<ul><li>바깥<ol><li>안쪽</li><li>둘째</li></ol></li></ul>');
  expect(result.html).toContain('<pre><code>```\n</code></pre>');
  expect(result.markdown).toBe(markdown);
  expect(result.roundTrip).toBe(result.html);
});

test('Markdown preserves literal hashes at the end of headings', async ({ page }) => {
  const html = '<h2>API #</h2><h3>릴리스 ###</h3><h2>C#</h2><h2>#######</h2><p>본문 #</p>';
  const result = await page.evaluate(source => {
    const editor = window.harness.editors.a as MarkdownEditorInstance;
    editor.setHTML(source, { history: false });
    const markdown = editor.getMarkdown();
    editor.setMarkdown(markdown, { history: false });
    return { markdown, restored: editor.getHTML() };
  }, html);

  expect(result.restored).toBe(html);
  expect(result.markdown).toBe(['## API \\#', '### 릴리스 \\###', '## C#', '## \\#######', '본문 #'].join('\n\n'));
});

test('Markdown import obeys the current schema and uses the document replacement history', async ({ page }) => {
  const result = await page.evaluate(() => {
    const editor = window.harness.editors.b as MarkdownEditorInstance;
    editor.setMarkdown('# 제목\n\n**굵게** *생략된 강조* [링크](https://example.com)');
    const after = editor.getHTML();
    const markdown = editor.getMarkdown();
    editor.history.undo();
    const undone = editor.getHTML();
    editor.history.redo();
    return { after, markdown, undone, redone: editor.getHTML() };
  });

  expect(result.after).toBe('<p>제목</p><p><strong>굵게</strong> 생략된 강조 링크</p>');
  expect(result.markdown).toBe('제목\n\n**굵게** 생략된 강조 링크');
  expect(result.undone).toBe('<p>second editor</p>');
  expect(result.redone).toBe(result.after);
});

test('Markdown preserves literal syntax and keeps raw HTML inert', async ({ page }) => {
  const result = await page.evaluate(() => {
    const editor = window.harness.editors.a as MarkdownEditorInstance;
    const html = '<p>3. Literal *name* &amp;amp; &lt;strong&gt;test&lt;/strong&gt;</p>'
      + '<p><a href="https://example.com/a(b)?x=1&amp;y=2">링크</a></p>';
    editor.setHTML(html, { history: false });
    const exportText = editor.getMarkdown();
    editor.setMarkdown(exportText, { history: false });
    const roundTrip = editor.getHTML();
    editor.setMarkdown('<strong>literal</strong> &copy;', { history: false });
    return { html, roundTrip, canUndo: editor.history.canUndo() };
  });

  expect(result.roundTrip).toBe(result.html);
  expect(await getHTML(page)).toBe('<p>&lt;strong&gt;literal&lt;/strong&gt; ©</p>');
  expect(result.canUndo).toBe(false);
});

test('Markdown enforces the link policy and keeps remote image sources inert', async ({ page }) => {
  const resourceRequests: string[] = [];
  await page.route('https://media.example.test/**', route => {
    resourceRequests.push(route.request().url());
    return route.abort();
  });
  const html = await page.evaluate(() => {
    const editor = window.harness.editors.a as MarkdownEditorInstance;
    editor.setMarkdown('[Allowed](https://example.com) [Blocked](ftp://example.com) '
      + '![Preview](https://media.example.test/markdown.png) <img src="https://media.example.test/html.png">');
    return editor.el?.innerHTML;
  });

  await expect(page.locator('.editor-a')).toContainText('Preview <img');
  expect(html).toBe('<p><a href="https://example.com">Allowed</a> <a>Blocked</a> Preview '
    + '&lt;img src="https://media.example.test/html.png"&gt;</p>');
  expect(resourceRequests).toEqual([]);
});

test('export keeps plain URLs and text after a hard break from becoming new formatting', async ({ page }) => {
  const result = await page.evaluate(() => {
    const editor = window.harness.editors.a as MarkdownEditorInstance;
    const source = '<p>https://example.com www.example.com a@b.com<br># heading<br>---</p>';
    editor.setHTML(source, { history: false });
    const encoded = editor.getMarkdown();
    editor.setMarkdown(encoded, { history: false });
    return { source, roundTrip: editor.getHTML() };
  });

  expect(result.roundTrip).toBe(result.source);
});

test('adjacent emphasis spans retain their formatting and following text', async ({ page }) => {
  const result = await page.evaluate(() => {
    const editor = window.harness.editors.a as MarkdownEditorInstance;
    editor.setHTML('<p><strong>굵게<em>겹침</em></strong><em>기울임</em>과 <em>기울임</em><strong>굵게</strong>를</p>');
    const { getHTML, getJSON, setHTML } = editor;
    const html = getHTML();
    editor.setHTML = () => { throw new Error('Markdown import must use the DOM'); };
    editor.getHTML = () => { throw new Error('Markdown export must use the DOM'); };
    editor.getJSON = () => { throw new Error('Markdown export must use the DOM'); };
    try {
      const markdown = editor.getMarkdown();
      editor.setMarkdown(markdown, { history: false });
      return { html, roundTrip: getHTML() };
    } finally {
      Object.assign(editor, { getHTML, getJSON, setHTML });
    }
  });

  expect(result.roundTrip).toBe(result.html);
});

test('punctuation and nested emphasis round trip without changing the marks', async ({ page }) => {
  const result = await page.evaluate(() => {
    const editor = window.harness.editors.a as MarkdownEditorInstance;
    editor.setHTML('<p>앞<em>“강조”</em>뒤 A<strong>(B)</strong>C</p>'
      + '<p><strong><em>겹침</em></strong> <em><strong>역순</strong></em></p>'
      + '<p>앞<strong><em>강조</em></strong><em>기울임</em><s>(취소선)</s>뒤</p>');
    const html = editor.getHTML();
    editor.setMarkdown(editor.getMarkdown(), { history: false });
    return { html, roundTrip: editor.getHTML() };
  });

  expect(result.roundTrip).toBe(result.html);
});

test('Markdown preserves paragraphs in a loose list', async ({ page }) => {
  const result = await page.evaluate(() => {
    const editor = window.harness.editors.a as MarkdownEditorInstance;
    const markdown = '- first\n\n  second\n\n- third';
    editor.setMarkdown(markdown, { history: false });
    return editor.getMarkdown();
  });

  expect(result).toBe('- first\n\n  second\n\n- third');
});

test('Markdown can provide initial content before the first mount', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const entry = '/src/core/editor.ts';
    const { createEditor } = await import(entry) as typeof import('../src/core/editor');
    const markdownEntry = '/src/markdown.ts';
    const { Markdown } = await import(markdownEntry) as typeof import('../src/markdown');
    const editor = createEditor({ extensions: [], initialValue: '<p>old</p>', markdown: Markdown });
    editor.setHTML('<p>new HTML</p>');
    editor.setMarkdown('초안');
    const htmlEditor = createEditor({ extensions: [], markdown: Markdown });
    htmlEditor.setMarkdown('old Markdown');
    htmlEditor.setHTML('<p>HTML 초안</p>');
    const host = document.createElement('div');
    document.body.append(host);
    editor.mount(host);
    htmlEditor.mount(host);
    const result = { html: editor.getHTML(), restoredHTML: htmlEditor.getHTML(), canUndo: editor.history.canUndo() };
    editor.unmount();
    editor.destroy();
    htmlEditor.unmount();
    htmlEditor.destroy();
    host.remove();
    return result;
  });

  expect(result).toEqual({ html: '<p>초안</p>', restoredHTML: '<p>HTML 초안</p>', canUndo: false });
});
