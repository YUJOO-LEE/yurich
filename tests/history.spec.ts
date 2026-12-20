import { test, expect } from '@playwright/test';
import {
  openHarness, setContent, select, caret, execute, expectHTML, undoKey, redoKey, newHistoryEntry,
} from './helpers';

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
    editor.setHTML('<p>first</p><p>middle</p><p>last</p>', { history: false });
    const root = editor.el!;
    const [first, middle, last] = root.children;
    editor.change(() => middle.remove());

    return (['undo', 'redo'] as const).map(direction => {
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
