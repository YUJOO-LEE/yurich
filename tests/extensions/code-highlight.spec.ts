import { expect, test, type Page } from '@playwright/test';
import { caret, execute, getHTML, getJSON, openHarness, redo, select, settle, undo } from '../harness/helpers';
import { openBlock } from './fixtures';

async function openCode(page: Page, html: string) {
  await openBlock(page, 'CodeHighlight', html);
  await settle(page);
}

async function requireHighlights(page: Page) {
  test.skip(!await page.evaluate(() =>
    !!CSS.highlights && typeof Highlight !== 'undefined' && typeof StaticRange !== 'undefined'));
}

const active = (page: Page, language: string) =>
  page.evaluate(value => window.harness.editors.a.isActive('setCodeLanguage', value), language);

test('repeated line breaks in highlighted code count once and undo independently', async ({ page }) => {
  await openCode(page, '<pre data-language="ts">한글</pre>');
  await caret(page, '한글');
  const text = () => page.evaluate(() => {
    const { a } = window.harness.editors;
    return [a.getText(), a.getCharacterCount()];
  });
  await page.keyboard.press('Enter');
  expect(await text()).toEqual(['한글\n', 3]);
  await page.keyboard.press('Shift+Enter');
  expect(await text()).toEqual(['한글\n\n', 4]);
  await undo(page);
  expect(await text()).toEqual(['한글\n', 3]);
  await redo(page);
  await page.keyboard.insertText('끝');
  expect(await getHTML(page)).toBe('<pre data-language="ts">한글\n\n끝</pre>');
});

test('language aliases agree with the toolbar while saved labels keep their spelling', async ({ page }) => {
  await openCode(page, '<pre>let price</pre><pre class="language-py">fruit</pre>' +
    '<pre class="language-json"><code class="hljs language-TS">const pears</code></pre>');
  await caret(page, 'let');
  expect(await active(page, 'js')).toBe(true);
  expect(await active(page, 'ts')).toBe(false);
  await caret(page, 'fruit');
  expect(await active(page, 'python')).toBe(true);
  await caret(page, 'const');
  expect(await active(page, 'TypeScript')).toBe(true);
  expect(await active(page, 'javascript')).toBe(false);
  expect(await getHTML(page)).toBe('<pre>let price</pre><pre data-language="py">fruit</pre>' +
    '<pre data-language="ts">const pears</pre>');
  expect((await getJSON(page)).content.map(block => block.attrs?.language)).toEqual([undefined, 'py', 'ts']);
});

test('language import only reads code labels and works in either order with CodeBlock', async ({ page }) => {
  await openHarness(page);
  const values = await page.evaluate(() => {
    const h = window.harness;
    const a = h.editors.a;
    const blocks = h.extensions.filter(ext => ext.name === 'codeBlock');
    return [[...blocks, h.CodeHighlight], [h.CodeHighlight, ...blocks]].map(extensions => {
      a.setOptions({ extensions });
      a.setHTML('<pre data-language="json"><code class="language-html">5</code></pre>' +
        '<pre class="language-xml"><span class="language-py">fruit</span></pre>' +
        '<pre data-language="invalid label"><code class="language-css">body</code></pre>');
      return a.getHTML();
    });
  });
  const expected = '<pre data-language="json">5</pre><pre data-language="xml">fruit</pre><pre data-language="css">body</pre>';
  expect(values).toEqual([expected, expected]);
});

test('the whole block selection gets one language and one undo step in either direction', async ({ page }) => {
  const before = '<pre data-language="ts">first</pre><p>second</p><p>last</p>';
  await openCode(page, before);
  for (const reverse of [false, true]) {
    if (reverse) await select(page, { text: 'second', at: 'end' }, { text: 'first', at: 2 });
    else await select(page, { text: 'first', at: 2 }, { text: 'last', at: 0 });
    expect(await active(page, 'ts')).toBe(false);
    await execute(page, 'setCodeLanguage', 'py');
    const after = '<pre data-language="py">first</pre><pre data-language="py">second</pre><p>last</p>';
    expect(await getHTML(page)).toBe(after);
    expect(await active(page, 'python')).toBe(true);
    expect(await page.evaluate(() => getSelection()?.anchorOffset)).toBe(reverse ? 6 : 2);
    await undo(page);
    expect(await getHTML(page)).toBe(before);
    await redo(page);
    expect(await getHTML(page)).toBe(after);
    await undo(page);
  }
});

test('a root selection keeps every converted block selected with the requested language', async ({ page }) => {
  const before = '<p></p><p>one</p><p>two</p><p><br></p>';
  await openCode(page, before);
  await page.locator('.editor-a').evaluate(root => getSelection()!.selectAllChildren(root));
  await execute(page, 'setCodeLanguage', 'ts');
  expect(await getHTML(page)).toBe(['', 'one', 'two', '<br>'].map(text => `<pre data-language="ts">${text}</pre>`).join(''));
  expect(await page.evaluate(() => window.harness.editors.a.getSelectedText())).toBe('\none\ntwo\n');
  await undo(page);
  expect(await getHTML(page)).toBe(before);
});

test('converting parent text to code leaves child lists, tasks and tables attached', async ({ page }) => {
  await openHarness(page);
  await page.evaluate(() => {
    const { editors: { a }, extensions, TaskList, Table, CodeHighlight } = window.harness;
    a.setOptions({ extensions: [CodeHighlight, Table, TaskList, ...extensions] });
  });
  const nested = '<ul><li data-checked="false">child</li></ul>';
  const table = '<table><tr><td>child</td></tr></table>';
  for (const source of [
    '<ol><li>parent' + nested + '</li></ol>',
    '<ul><li data-checked="true">parent' + nested + '</li></ul>',
    '<ul><li data-checked="true">parent' + table + '</li></ul>',
    '<blockquote>parent' + table + '</blockquote>',
  ]) {
    await page.evaluate(html => window.harness.editors.a.setHTML(html), source);
    const original = await getHTML(page);
    await caret(page, 'parent', 3);
    await execute(page, 'setCodeLanguage', 'ts');
    expect(await getHTML(page)).toBe(original.replace('>parent<', '><pre data-language="ts">parent</pre><'));
    expect(await active(page, 'ts')).toBe(true);
    await undo(page);
    expect(await getHTML(page)).toBe(original);
  }
});

test('selecting a whole quote changes its paragraphs without turning the quote into code', async ({ page }) => {
  await openHarness(page);
  await page.evaluate(() => {
    const { editors: { a }, extensions, CodeHighlight } = window.harness;
    a.setOptions({ extensions: [CodeHighlight, ...extensions] });
    a.setHTML('<blockquote><p>one</p><p>two</p></blockquote>');
    getSelection()!.selectAllChildren(a.el!);
  });
  await execute(page, 'setCodeLanguage', 'ts');
  expect(await getHTML(page)).toBe('<blockquote><pre data-language="ts">one</pre><pre data-language="ts">two</pre></blockquote>');
});

test('without CSS highlights, code still edits and deactivating the extension clears only its metadata', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(CSS, 'highlights', { value: undefined }));
  await openCode(page, '<p>count</p>');
  await caret(page, 'count');
  await execute(page, 'setCodeLanguage', 'TS');
  await page.keyboard.insertText(' = 3');
  const saved = '<pre data-language="ts">count = 3</pre>';
  expect(await getHTML(page)).toBe(saved);
  await execute(page, 'setCodeLanguage', 'invalid label');
  expect(await getHTML(page)).toBe(saved);
  await page.evaluate(() => {
    const h = window.harness;
    h.editors.a.setOptions({ extensions: h.extensions });
  });
  await expect(page.locator('.editor-a pre')).not.toHaveAttribute('data-language');
  expect(await getHTML(page)).toBe('<pre>count = 3</pre>');
  await page.evaluate(() => {
    const h = window.harness;
    h.editors.a.setOptions({ extensions: [h.CodeHighlight] });
  });
  expect((await getJSON(page)).content[0].attrs).toBeUndefined();
});

test('only edited code repaints, and unmounting leaves other editors and highlights intact', async ({ page }) => {
  await openCode(page, '<pre>const a = 1;</pre><pre>let b = 2;</pre>');
  await requireHighlights(page);
  const result = await page.evaluate(async () => {
    const h = window.harness;
    const { a, b } = h.editors;
    const tick = async () => {
      await Promise.resolve();
      await new Promise(requestAnimationFrame);
    };
    const keywords = () => Array.from(CSS.highlights)
      .flatMap(([key, group]) => key.endsWith('-keyword') ? Array.from(group) : []);
    const foreign = new Highlight();
    CSS.highlights.set('other-editor', foreign);
    b.setOptions({ extensions: [h.CodeHighlight] });
    b.setHTML('<pre>var c = 3;</pre>');
    await tick();
    const [first, second, third] = keywords();
    const host = a.el!.parentElement!;
    getSelection()!.collapse(first.startContainer, 0);
    a.execute('setCodeLanguage', 'ts');
    await tick();
    const same = keywords().includes(first);
    const changes = new MutationObserver(() => {});
    changes.observe(a.el!, { subtree: true, attributes: true });
    a.execute('setCodeLanguage', 'ts');
    const writes = changes.takeRecords().length;
    changes.disconnect();
    a.execute('setCodeLanguage', 'unknown');
    await tick();
    const otherBlocks = keywords().length === 2 && keywords().includes(second) && keywords().includes(third);
    a.unmount();
    await tick();
    const otherEditor = keywords().length === 1 && keywords().includes(third);
    a.mount(host);
    await tick();
    const remounted = keywords().length;
    a.setOptions({ extensions: [] });
    b.setOptions({ extensions: [] });
    await tick();
    return { writes, same, otherBlocks, otherEditor, remounted, keys: Array.from(CSS.highlights.keys()) };
  });
  expect(result).toEqual({ writes: 0, same: true, otherBlocks: true, otherEditor: true, remounted: 2, keys: ['other-editor'] });
});

test('token offsets survive escaped markup, Korean text, line breaks and edits in the same text node', async ({ page }) => {
  await openCode(page, '<pre>// &lt;&amp;&gt; 👋 한글<br>const name = "가&amp;나";</pre>');
  await requireHighlights(page);
  const tokens = () => page.evaluate(() => Array.from(CSS.highlights).flatMap(([key, ranges]) =>
    Array.from(ranges, range => [key.split('-').pop(), range.startContainer.textContent?.slice(range.startOffset, range.endOffset)])));
  const before = [['keyword', 'const'], ['string', '"가&나"'], ['comment', '// <&> 👋 한글']];
  expect(await tokens()).toEqual(before);
  await select(page, 'const');
  await page.keyboard.insertText('let');
  await settle(page);
  expect(await tokens()).toEqual([['keyword', 'let'], ...before.slice(1)]);
  await undo(page);
  await settle(page);
  expect(await tokens()).toEqual(before);
});

test('pending Korean input postpones highlighting until composition finishes or editing is disabled', async ({ page }) => {
  await openCode(page, '<pre>const name = 3</pre>');
  await requireHighlights(page);
  const keywordCount = () => page.evaluate(() => Array.from(CSS.highlights).find(([key]) => key.endsWith('-keyword'))?.[1].size);
  const root = page.locator('.editor-a');
  await root.evaluate(el => {
    el.dispatchEvent(new CompositionEvent('compositionstart'));
    el.querySelector('pre')!.textContent = '가격 = 3';
  });
  await settle(page);
  expect(await keywordCount()).toBe(1);
  await root.evaluate(el => el.dispatchEvent(new CompositionEvent('compositionend', { data: '가격' })));
  await settle(page);
  expect(await keywordCount()).toBe(0);
  await root.evaluate(el => {
    el.dispatchEvent(new CompositionEvent('compositionstart'));
    el.querySelector('pre')!.textContent = 'let 가격 = 3';
  });
  await settle(page);
  expect(await keywordCount()).toBe(0);
  await page.evaluate(() => window.harness.editors.a.setEditable(false));
  await settle(page);
  expect(await keywordCount()).toBe(1);
});

test('CodeHighlight alone colors code without editing markup, undo or selection', async ({ page }) => {
  const root = await openBlock(page, 'CodeHighlight', '<p>const a = 7;</p>', 'markdown');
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
