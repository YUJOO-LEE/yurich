import { test, expect } from '@playwright/test';
import {
  openHarness, setContent, select, caret, execute, expectHTML, undoKey, redoKey, newHistoryEntry,
} from '../../harness/helpers';

test.beforeEach(({ page }) => openHarness(page));

test('undo retains a leading newline typed into a code block', async ({ page }) => {
  await setContent(page, '<pre>abc</pre>');
  await caret(page, 'abc', 0);
  const restored = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.insertText('\n');
    a.insertText('!');
    a.history.undo();
    return a.getText();
  });
  expect(restored).toBe('\nabc');
});

test('undo and redo step through typing, and the caret comes back with them', async ({ page }) => {
  await setContent(page, '<p>abc</p><p>def</p>');
  await caret(page, 'def', 1);
  await newHistoryEntry(page);
  await page.keyboard.type('X');
  await newHistoryEntry(page);
  await page.keyboard.type('Y');
  await newHistoryEntry(page);

  await undoKey(page);
  await expectHTML(page, '<p>abc</p><p>dXef</p>');
  await page.keyboard.type('Q');
  await expectHTML(page, '<p>abc</p><p>dXQef</p>');
});

test('redo works with Shift and with an uppercase key', async ({ page }) => {
  await setContent(page, '<p>abc</p>');
  await caret(page, 'abc');
  await newHistoryEntry(page);
  await page.keyboard.type('X');
  await newHistoryEntry(page);

  await undoKey(page);
  await expectHTML(page, '<p>abc</p>');
  await redoKey(page);
  await expectHTML(page, '<p>abcX</p>');

  await undoKey(page);
  await page.evaluate(() => {
    document.querySelector('.editor-a')!.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Z', ctrlKey: true, shiftKey: true, bubbles: true, cancelable: true,
    }));
  });
  await expectHTML(page, '<p>abcX</p>');
});

test('reading text from a native input listener keeps typing in a single undo step', async ({ page }) => {
  await caret(page, 'Hello World');
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.el!.addEventListener('input', () => a.getText(), true);
  });
  await page.keyboard.type('xyz');
  await expectHTML(page, '<p>Hello Worldxyz</p>');
  await undoKey(page);
  await expectHTML(page, '<p>Hello World</p>');
});

test('editing a disabled heading preserves text on both sides of a mark', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setHTML('<h2>first</h2><p>last</p>', { history: false });
    const word = a.el!.firstChild!.firstChild!;
    getSelection()!.setBaseAndExtent(word, 1, word, 3);
    a.setOptions({ extensions: a.extensions.filter(ext => ext.name === 'bold') });
    a.execute('toggleBold');
    const html = a.getHTML();
    a.history.undo();
    return [html, a.getText()];
  });
  expect(result).toEqual(['<p>f<strong>ir</strong>st</p><p>last</p>', 'first\nlast']);
});

test('a text edit normalizes neighboring blocks and marks disabled since the last edit', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setOptions({ extensions: [...a.extensions, { name: 'note', blocks: [{ tag: 'note', type: 'note' }] }] });
    a.setHTML('<note>First</note><note>Second</note><p><strong>last</strong></p>', { history: false });
    getSelection()!.collapse(a.el!.lastChild!.firstChild!.firstChild!, 2);
    a.setOptions({ extensions: [] });
    a.insertText('!');
    return [a.el!.innerHTML, a.getHTML(), a.getJSON().content.map(block => block.type)];
  });
  const html = '<p>First</p><p>Second</p><p>la!st</p>';
  expect(result).toEqual([html, html, ['paragraph', 'paragraph', 'paragraph']]);
});

test('undo and redo after disabling nested lists keep every line and the caret', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setHTML('<ul><li>one<ul><li>two</li></ul></li><li>three</li></ul><p>last</p>', { history: false });
    getSelection()!.collapse(a.el!.lastElementChild!.firstChild!, 0);
    a.insertText('!');
    a.setOptions({ extensions: [] });
    a.history.undo();
    const html = a.getHTML();
    a.history.redo();
    const text = a.getText();
    a.history.undo();
    a.insertText('?');
    return [html, text, a.getText()];
  });
  expect(result).toEqual([
    '<p>one</p><p>two</p><p>three</p><p>last</p>', 'one\ntwo\nthree\n!last', 'one\ntwo\nthree\n?last',
  ]);
});

test('changing extensions keeps the first typed mark in an empty editor', async ({ page }) => {
  const editor = await page.evaluateHandle(async () => {
    const entry = '/src/core/editor.ts';
    const { createEditor } = await import(entry) as typeof import('../../../src/core/editor');
    const editor = createEditor({ extensions: [] });
    editor.mount(document.body);
    editor.setOptions({ extensions: window.harness.extensions.filter(ext => ext.name === 'bold') });
    editor.focus();
    getSelection()!.collapse(editor.el!, 0);
    editor.execute('toggleBold');
    return editor;
  });
  await page.keyboard.type('xyz');
  expect(await editor.evaluate(editor => editor.getHTML())).toBe('<p><strong>xyz</strong></p>');
});

test('the first mark after changing extensions can reuse a former block tag or alias', async ({ page }) => {
  const results = await page.evaluate(() => {
    const { a } = window.harness.editors;
    const code = a.extensions.filter(ext => ext.name === 'code');
    return [{ tag: 'pre', aliases: ['code'] }, { tag: 'code' }].map(block => {
      a.setOptions({ extensions: [{ name: 'legacy', blocks: [{ ...block, type: 'legacy' }] }] });
      a.setHTML('<p>abc</p>', { history: false });
      const word = a.el!.firstChild!.firstChild!;
      getSelection()!.setBaseAndExtent(word, 1, word, 2);
      a.setOptions({ extensions: code });
      a.execute('toggleCode');
      const edited = a.getHTML();
      a.history.undo();
      const restored = a.getHTML();
      a.history.redo();
      return [edited, restored, a.getHTML()];
    });
  });
  const marked = '<p>a<code>b</code>c</p>';
  for (const result of results) expect(result).toEqual([marked, '<p>abc</p>', marked]);
});

test('turning off a nested block preserves enabled parents, children and line breaks', async ({ page }) => {
  const results = await page.evaluate(() => {
    const { a } = window.harness.editors;
    const extensions = [...a.extensions, { name: 'note', blocks: [{ tag: 'note', type: 'note' }] }];
    const change = (content: string, disabled: string) => {
      a.setOptions({ extensions });
      a.setHTML('<blockquote>' + content + '</blockquote><p>last</p>', { history: false });
      getSelection()!.collapse(a.el!.lastChild!.firstChild!, 0);
      a.setOptions({ extensions: extensions.filter(ext => ext.name !== disabled) });
      a.insertText('!');
      const edited = a.getHTML();
      a.history.undo();
      const restored = a.getHTML();
      a.history.redo();
      return [edited, restored, a.getHTML()];
    };
    const headings = '<h2>title</h2><h3>subtitle</h3>';
    return [
      change(headings, 'heading'),
      change(headings, 'blockquote'),
      change('<ul><li>first</li><li>second</li></ul>', 'unorderedList'),
      change('<note>first</note><note>second</note>', 'note'),
      change('<note>first</note><note>second</note>', 'blockquote'),
    ];
  });
  const blocks = [
    '<blockquote><p>title</p><p>subtitle</p></blockquote>',
    '<h2>title</h2><h3>subtitle</h3>',
    '<blockquote><p>first</p><p>second</p></blockquote>',
    '<blockquote><p>first</p><p>second</p></blockquote>',
    '<note>first</note><note>second</note>',
  ];
  expect(results).toEqual(blocks.map(html => [html + '<p>!last</p>', html + '<p>last</p>', html + '<p>!last</p>']));
});

test('disabling lists before editing keeps items as paragraphs through redo', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { a } = window.harness.editors;
    const extensions = a.extensions;
    return [[], extensions.filter(ext => ext.name === 'orderedList')].map(remaining => {
      a.setOptions({ extensions });
      a.setHTML('<ul><li>one<ul><li>two</li></ul></li><li>three</li></ul><p>last</p>', { history: false });
      getSelection()!.collapse(a.el!.lastElementChild!.firstChild!, 0);
      a.setOptions({ extensions: remaining });
      a.insertText('!');
      const html = a.getHTML();
      a.history.undo();
      const undone = a.getText();
      a.history.redo();
      return [html, undone, a.getHTML()];
    });
  });
  const html = '<p>one</p><p>two</p><p>three</p><p>!last</p>';
  for (const state of result) expect(state).toEqual([html, 'one\ntwo\nthree\nlast', html]);
});

test('pasting blocks after disabling a custom block keeps adjacent paragraphs separate', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setOptions({ extensions: [{ name: 'note', blocks: [{ tag: 'note', type: 'note' }] }] });
    a.setHTML('<note>first</note><note>second</note><p>last</p>', { history: false });
    getSelection()!.collapse(a.el!.lastChild!.firstChild!, 1);
    a.setOptions({ extensions: [] });
    a.insertHTML('<p>one</p><p>two</p>');
    return a.getText();
  });
  expect(result).toBe('first\nsecond\nl\none\ntwo\nast');
});

test('a backward selection stays on its paragraph when a list becomes multiple blocks', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setHTML('<ul><li>first</li><li>second</li></ul><p>target</p><p>end</p>', { history: false });
    const selection = getSelection()!;
    selection.setBaseAndExtent(a.el!, 2, a.el!, 1);
    a.setHTML('<p>replacement</p>');
    a.setOptions({ extensions: [] });
    a.history.undo();
    return [a.getSelectedText(), selection.anchorOffset, selection.focusOffset, a.getHTML()];
  });
  expect(result).toEqual(['target', 3, 2, '<p>first</p><p>second</p><p>target</p><p>end</p>']);
});

test('undo preserves paragraphs and the caret when a block extension was disabled', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setOptions({ extensions: [{ name: 'note', blocks: [{ tag: 'note', type: 'note' }] }] });
    a.setHTML('<note>First</note><note>Next</note><p>Last</p>', { history: false });
    a.focus();
    getSelection()!.collapse(a.el!.children[1].firstChild!, 2);
    a.setOptions({ extensions: [] });
    a.setHTML('<p>Second</p><p>Last</p>');
    a.history.undo();
    const html = a.getHTML();
    const json = a.getJSON().content.map(block => block.content?.[0].text);
    a.history.redo();
    const redone = a.getText();
    a.history.undo();
    a.insertText('!');
    return { html, json, redone, edited: a.getHTML() };
  });
  expect(result).toEqual({
    html: '<p>First</p><p>Next</p><p>Last</p>',
    json: ['First', 'Next', 'Last'],
    redone: 'Second\nLast',
    edited: '<p>First</p><p>Ne!xt</p><p>Last</p>',
  });
});

test('a failed restore keeps both history entries available for retry', async ({ page }) => {
  const result = await page.evaluate(() => {
    const editor = window.harness.editors.a;
    let rejected: string | null = null;
    editor.setOptions({ extensions: [{
      name: 'test-mark',
      marks: [{ tag: 'strong', type: 'bold', attrs: {
        title(value) {
          if (rejected && value === rejected) throw new Error('Attribute validation failed');
          return value;
        },
      } }],
    }] });
    const first = '<p><strong title="first">first</strong></p>';
    const middle = '<p>middle</p>';
    const last = '<p><strong title="last">last</strong></p>';
    editor.setHTML(first, { history: false });
    editor.setHTML(middle);
    editor.setHTML(last);
    editor.history.undo();

    const rejectRestore = (action: 'undo' | 'redo', title: string) => {
      rejected = title;
      let failed = false;
      try {
        editor.history[action]();
      } catch (error) {
        if (!(error instanceof Error) || error.message !== 'Attribute validation failed') throw error;
        failed = true;
      }
      rejected = null;
      return { failed, html: editor.getHTML(), canUndo: editor.history.canUndo(), canRedo: editor.history.canRedo() };
    };

    const failedUndo = rejectRestore('undo', 'first');
    editor.history.undo();
    const afterRetryUndo = editor.getHTML();
    editor.history.redo();
    const failedRedo = rejectRestore('redo', 'last');
    editor.history.redo();
    return { failedUndo, failedRedo, afterRetryUndo, afterRetryRedo: editor.getHTML() };
  });

  const unchanged = { failed: true, html: '<p>middle</p>', canUndo: true, canRedo: true };
  expect(result.failedUndo).toEqual(unchanged);
  expect(result.failedRedo).toEqual(unchanged);
  expect(result.afterRetryUndo).toBe('<p><strong title="first">first</strong></p>');
  expect(result.afterRetryRedo).toBe('<p><strong title="last">last</strong></p>');
});

test('undo and redo of a removed block keep its neighboring DOM nodes', async ({ page }) => {
  const result = await page.evaluate(() => {
    const editor = window.harness.editors.a;
    const extensions = () => [{ name: 'citation', marks: [{ tag: 'cite', type: 'citation' }] }];
    editor.setOptions({ extensions: extensions() });
    editor.setHTML('<p>first</p><p>middle</p><p>last</p>', { history: false });
    const root = editor.el!;
    const [first, middle, last] = root.children;
    editor.change(() => middle.remove());

    return (['undo', 'redo'] as const).map(direction => {
      editor.setOptions({ extensions: extensions() });
      editor.history[direction]();
      return {
        html: editor.getHTML(),
        sameNeighbors: root.firstElementChild === first && root.lastElementChild === last,
      };
    });
  });

  expect(result).toEqual([
    { html: '<p>first</p><p>middle</p><p>last</p>', sameNeighbors: true },
    { html: '<p>first</p><p>last</p>', sameNeighbors: true },
  ]);
});

test('undoing Backspace returns the caret to the empty list item', async ({ page }) => {
  await setContent(page, '<ul><li>one</li></ul>');
  await caret(page, 'one');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Backspace');
  await expectHTML(page, '<ul><li>one</li></ul><p><br></p>');
  await undoKey(page);
  await expect(page.locator('.editor-a li')).toHaveCount(2);
  await page.keyboard.type('two');
  await expect(page.locator('.editor-a li')).toHaveText(['one', 'two']);
});

test('history distinguishes the two sides of a soft break at the same text offset', async ({ page }) => {
  await setContent(page, '<blockquote>a<br><strong>b</strong></blockquote>');
  await caret(page, 'b', 'start');
  await execute(page, 'setHeading', 2);
  await undoKey(page);
  await expectHTML(page, '<blockquote>a<br><strong>b</strong></blockquote>');
  const restored = await page.locator('.editor-a strong').evaluate(strong => {
    const selection = window.getSelection()!;
    return selection.anchorNode === strong.firstChild && selection.anchorOffset === 0;
  });
  expect(restored).toBe(true);
});

for (const { content, text, offset, expected } of [
  { content: '<p>a<strong>bb</strong><em>cc</em><u>dd</u></p>', text: 'cc', offset: 1, expected: '<p>abb<em>cXc</em><u>dd</u></p>' },
  { content: '<p>a<br><strong>bb</strong>cc</p>', text: 'bb', offset: 0, expected: '<p>a<br>Xbbcc</p>' },
]) {
  test(`undo remaps the caret inside ${text} after a mark is disabled`, async ({ page }) => {
    await page.evaluate(html => window.harness.editors.a.setHTML(html, { history: false }), content);
    await caret(page, text, offset);
    await execute(page, 'setHeading', 2);
    await page.evaluate(() => {
      const editor = window.harness.editors.a;
      editor.setOptions({ extensions: editor.extensions.filter(ext => !ext.marks?.some(mark => mark.tag === 'strong')) });
    });
    await undoKey(page);
    await page.keyboard.type('X');
    await expectHTML(page, expected);
  });
}

test('undo respects a mark disabled before editing another paragraph', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setHTML('<p>ab<strong>cdXYZ</strong>ef</p><p><strong>tail</strong></p>', { history: false });
    const word = a.el!.querySelector('strong')!.firstChild!;
    const selection = getSelection()!;
    selection.setBaseAndExtent(word, 2, word, 0);
    a.setOptions({ extensions: [] });
    a.change(() => { a.el!.lastElementChild!.textContent = 'updated'; });
    const selected = a.getSelectedText();
    const backward = selection.anchorOffset > selection.focusOffset;
    a.history.undo();
    a.replaceSelection('!');
    return [selected, backward, a.getHTML()];
  });
  expect(result).toEqual(['cd', true, '<p>ab!XYZef</p><p>tail</p>']);
});

test('undo keeps the caret after a discarded comment', async ({ page }) => {
  const html = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setHTML('<p>before</p>', { history: false });
    const p = a.el!.firstElementChild!;
    a.change(() => p.prepend(document.createComment('block')));
    getSelection()!.collapse(p.lastChild!, 3);
    a.setHTML('<p>after</p>');
    a.history.undo();
    a.insertText('!');
    return a.getHTML();
  });
  expect(html).toBe('<p>bef!ore</p>');
});

test('undo does not carry pending formatting into a document loaded on focus', async ({ page }) => {
  const active = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setHTML('<p>before</p>', { history: false });
    a.focus();
    const root = a.el!;
    const selection = getSelection()!;
    selection.collapse(root.firstChild!.firstChild, 2);
    a.execute('toggleBold');
    a.insertText('!');
    root.blur();
    selection.removeAllRanges();
    root.addEventListener('focus', () => {
      a.setHTML('<p>switched</p>', { history: false });
      selection.collapse(root.firstChild!.firstChild, 0);
    }, { once: true });
    a.history.undo();
    return a.isActive('toggleBold');
  });
  expect(active).toBe(false);
});

test('a document loaded on focus during undo starts its own history', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setHTML('<p>before</p>', { history: false });
    a.focus();
    getSelection()!.collapse(a.el!.firstChild!.firstChild!, 2);
    a.setHTML('<p>edited</p>');
    a.el!.blur();
    getSelection()!.removeAllRanges();
    a.el!.addEventListener('focus', () => a.setHTML('<p>switched</p>', { history: false }), { once: true });
    a.history.undo();
    const loaded = a.getText();
    const canRedo = a.history.canRedo();
    a.setHTML('<p>third</p>');
    a.history.undo();
    return { loaded, canRedo, restored: a.getText(), canUndo: a.history.canUndo() };
  });
  expect(result).toEqual({ loaded: 'switched', canRedo: false, restored: 'switched', canUndo: false });
});

test('undo keeps cached exports in sync with a neighboring edit during blur', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setOptions({ extensions: [{ name: 'button', marks: [{ tag: 'button', type: 'button' }] }] });
    a.setHTML('<p>before</p><p>tail</p>', { history: false });
    a.setHTML('<p><button>editable</button></p><p>more</p><p>tail</p>');
    const button = a.el!.querySelector('button')!;
    button.focus();
    button.addEventListener('blur', () => {
      a.getText();
      a.el!.lastElementChild!.firstChild!.nodeValue = 'updated';
    });
    a.getHTML();
    a.getJSON();
    a.history.undo();
    const restored = [a.getText(), a.getHTML(), a.getJSON().content[1].content?.[0].text];
    a.history.redo();
    return [...restored, a.getText()];
  });
  expect(result).toEqual(['before\nupdated', '<p>before</p><p>updated</p>', 'updated', 'editable\nmore\ntail']);
});

test('a document loaded on blur supersedes the undo in progress', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setOptions({ extensions: [{ name: 'button', marks: [{ tag: 'button', type: 'button' }] }] });
    a.setHTML('<p>before</p><p>tail</p>', { history: false });
    a.setHTML('<p><button>editable</button></p><p>tail</p>');
    const button = a.el!.querySelector('button')!;
    button.focus();
    button.addEventListener('blur', () => a.setHTML('<p>switched</p>', { history: false }), { once: true });
    a.history.undo();
    return [a.getHTML(), a.history.canUndo(), a.history.canRedo()];
  });
  expect(result).toEqual(['<p>switched</p>', false, false]);
});

test('reading HTML on blur during redo does not record a partially restored document', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setOptions({ extensions: [{ name: 'button', marks: [{ tag: 'button', type: 'button' }] }] });
    a.setHTML('<p><button>editable</button></p><p>more</p><p>tail</p>', { history: false });
    a.setHTML('<p>after</p><p>tail</p>');
    a.history.undo();
    const button = a.el!.querySelector('button')!;
    button.focus();
    button.addEventListener('blur', () => a.getHTML(), { once: true });
    a.history.redo();
    const redone = a.getText();
    a.history.undo();
    return [redone, a.getText(), a.history.canUndo()];
  });
  expect(result).toEqual(['after\ntail', 'editable\nmore\ntail', false]);
});

test('undo after editing a restored selection uses the current document structure', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setHTML('<p>ab<strong>cdXYZ</strong>ef</p>', { history: false });
    const word = a.el!.querySelector('strong')!.firstChild!;
    const selection = getSelection()!;
    selection.setBaseAndExtent(word, 3, word, 1);
    a.setHTML('<p>other</p>');
    a.setOptions({ extensions: a.extensions.filter(ext => ext.name !== 'bold') });
    a.history.undo();
    const original = a.getSelectedText();
    const backward = selection.anchorOffset > selection.focusOffset;
    a.replaceSelection('!');
    a.history.undo();
    const restored = a.getSelectedText();
    a.replaceSelection('?');
    return { original, backward, restored, html: a.getHTML() };
  });
  expect(result).toEqual({ original: 'dX', backward: true, restored: 'dX', html: '<p>abc?YZef</p>' });
});

test('undo remaps both sides of a break inside a disabled mark', async ({ page }) => {
  const selected = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setHTML('<p>ab<strong>cd<br>ef</strong>gh</p>', { history: false });
    const mark = a.el!.querySelector('strong')!;
    window.getSelection()!.setBaseAndExtent(mark, 1, mark, 2);
    a.setHTML('<p>after</p>');
    a.setOptions({ extensions: a.extensions.filter(ext => ext.name !== 'bold') });
    a.history.undo();
    return a.getSelectedText();
  });
  expect(selected).toBe('\n');
});

test('undo keeps an element caret boundary when only style syntax is normalized', async ({ page }) => {
  await setContent(page, '<p style="text-align: center;"><strong>abc</strong></p>');
  await page.locator('.editor-a p').evaluate(p => window.getSelection()!.collapse(p, 1));
  await execute(page, 'setHeading', 2);
  await undoKey(page);
  expect(await page.locator('.editor-a p').evaluate(p => {
    const selection = window.getSelection()!;
    return selection.anchorNode === p && selection.anchorOffset === 1;
  })).toBe(true);
});

test('undo keeps a backward selection between root blocks after style normalization', async ({ page }) => {
  await setContent(page, '<p>one</p><p><strong>two</strong></p>');
  const selection = await page.evaluate(() => {
    const { a } = window.harness.editors;
    const root = a.el!;
    const first = root.querySelector('p')!;
    a.change(() => { first.style.textAlign = 'center'; });
    const sel = window.getSelection()!;
    sel.setBaseAndExtent(root, 2, root, 1);
    a.change(() => { first.style.textAlign = 'right'; });
    a.history.undo();
    return [sel.anchorNode === root, sel.anchorOffset, sel.focusNode === root, sel.focusOffset];
  });
  expect(selection).toEqual([true, 2, true, 1]);
});

test('a bounded history drops the oldest edit and discards redo after a new edit', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const entry = '/src/core/editor.ts';
    const { createEditor } = await import(entry) as typeof import('../../../src/core/editor');
    return [0, 2].map(historyLimit => {
      const editor = createEditor({ extensions: [], historyLimit });
      editor.mount(document.body);
      try {
        for (const value of ['first', 'second', 'third']) editor.setHTML(value);
        for (let i = 0; i < 3; i++) editor.history.undo();
        const oldest = editor.getText();
        editor.history.redo();
        const redone = editor.getText();
        editor.setHTML('new');
        return { oldest, redone, canRedo: editor.history.canRedo() };
      } finally {
        editor.unmount();
        editor.destroy();
      }
    });
  });
  expect(result).toEqual([
    { oldest: 'third', redone: 'third', canRedo: false },
    { oldest: 'first', redone: 'second', canRedo: false },
  ]);
});

test('a command is one undo step', async ({ page }) => {
  await setContent(page, '<p>hello world</p>');
  await select(page, 'world');
  await newHistoryEntry(page);
  await execute(page, 'toggleBold');
  await newHistoryEntry(page);
  await undoKey(page);
  await expectHTML(page, '<p>hello world</p>');
  await redoKey(page);
  await expectHTML(page, '<p>hello <strong>world</strong></p>');
});

test('a command right after typing is undone on its own', async ({ page }) => {
  await setContent(page, '<p>hello world</p>');
  await caret(page, 'hello world');
  await newHistoryEntry(page);
  await page.keyboard.type('!!');
  await select(page, 'world!!');
  await execute(page, 'toggleBold');
  await undoKey(page);
  await expectHTML(page, '<p>hello world!!</p>');
  await undoKey(page);
  await expectHTML(page, '<p>hello world</p>');
});

test('the undo and redo buttons follow the history', async ({ page }) => {
  await setContent(page, '<p>abc</p>');
  await caret(page, 'abc');
  await newHistoryEntry(page);
  await page.keyboard.type('X');
  await expect(page.locator('#undo')).toBeEnabled();
  await expect(page.locator('#redo')).toBeDisabled();
  await newHistoryEntry(page);
  await undoKey(page);
  await expect(page.locator('#redo')).toBeEnabled();
});
