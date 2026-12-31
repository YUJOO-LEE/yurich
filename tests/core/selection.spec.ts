import { test, expect } from '@playwright/test';
import { openHarness, caret, select, expectHTML, settle } from '../harness/helpers';

test.beforeEach(({ page }) => openHarness(page));

test('a dialog can restore a backwards selection and format the original text', async ({ page }) => {
  await select(page, { text: 'World', at: 'end' }, { text: 'World', at: 'start' });
  const snapshot = await page.evaluateHandle(() => window.harness.editors.a.getSelection());
  await page.evaluate(() => {
    const input = document.body.appendChild(document.createElement('input'));
    input.focus();
    window.getSelection()!.removeAllRanges();
  });
  await page.keyboard.type('url');
  const restored = await page.evaluate(saved => {
    const { a, b } = window.harness.editors;
    const outside = [a.getSelection(), a.getSelectedText(), a.getSelectionRect(), b.restoreSelection(saved)];
    const ok = a.restoreSelection(saved);
    const rect = a.getSelectionRect();
    const selection = window.getSelection()!;
    return {
      outside, ok, collapsed: saved?.collapsed, text: a.getSelectedText(), focused: a.el === document.activeElement,
      offsets: [selection.anchorOffset, selection.focusOffset],
      visible: !!rect && rect.width > 0 && rect.height > 0,
    };
  }, snapshot);
  expect(restored).toEqual({
    outside: [null, '', null, false], ok: true, collapsed: false, text: 'World',
    focused: true, offsets: [11, 6], visible: true,
  });
  await settle(page);
  expect(await page.evaluate(() => window.harness.changes.a)).toEqual([]);
  await page.evaluate(() => window.harness.editors.a.execute('setLink', { href: 'https://example.com' }));
  await expectHTML(page, '<p>Hello <a href="https://example.com">World</a></p>');
});

test('caret snapshots are independent and retain the side of a line break', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { a, b } = window.harness.editors;
    a.setHTML('<p>a<br>b</p>', { history: false });
    const p = a.el!.firstChild!;
    a.focus();
    window.getSelection()!.collapse(p, 1);
    const first = a.getSelection();
    window.getSelection()!.collapse(p, 2);
    const second = a.getSelection();
    b.focus();
    return [first, second].map(saved => [
      saved?.collapsed, a.restoreSelection(saved), window.getSelection()!.anchorOffset, a.getSelectedText(),
    ]);
  });
  expect(result).toEqual([[true, true, 1, ''], [true, true, 2, '']]);
});

test('a selected soft break is text even when the range contains nothing else', async ({ page }) => {
  expect(await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setHTML('<p>a<br>b</p>', { history: false });
    const p = a.el!.firstChild!;
    window.getSelection()!.setBaseAndExtent(p, 1, p, 2);
    return a.getSelectedText();
  })).toBe('\n');
});

test('an inline mark around a soft break preserves the newline in both text APIs', async ({ page }) => {
  const text = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setHTML('<p>a<strong><br></strong>b</p>', { history: false });
    const p = a.el!.firstChild!;
    window.getSelection()!.setBaseAndExtent(p, 1, p, 2);
    return [a.getText(), a.getSelectedText()];
  });
  expect(text).toEqual(['a\nb', '\n']);
});

test('stale selections cannot move focus or edit a different document', async ({ page }) => {
  await caret(page, 'Hello');
  const results = await page.evaluate(() => {
    const { a, b } = window.harness.editors;
    const before = a.getSelection();
    a.insertText('!');
    const after = a.getSelection();
    a.history.undo();
    const undone = a.getSelection();
    a.history.redo();
    const reloaded = a.getSelection();
    a.setHTML(a.getHTML(), { history: false });
    b.focus();
    return [[before, after, undone, reloaded].map(saved => [!!saved, a.restoreSelection(saved)]),
      document.activeElement === b.el];
  });
  expect(results).toEqual([Array(4).fill([true, false]), true]);
});

test('a rejected edit restores saved ranges in the unchanged document', async ({ page }) => {
  await select(page, { text: 'World', at: 'end' }, { text: 'World', at: 'start' });
  expect(await page.evaluate(() => {
    const { a, b } = window.harness.editors;
    a.setOptions({ maxLength: 11 });
    const saved = a.getSelection();
    const selection = getSelection()!;
    selection.collapse(a.el!.firstChild!.firstChild!, 2);
    a.insertText('!');
    b.focus();
    return [a.restoreSelection(saved), a.getSelectedText(), selection.anchorOffset, selection.focusOffset];
  })).toEqual([true, 'World', 11, 6]);
  await expectHTML(page, '<p>Hello World</p>');
});

test('an empty document replacement still invalidates saved positions', async ({ page }) => {
  expect(await page.evaluate(() => {
    const { a, b } = window.harness.editors;
    a.setHTML('');
    a.focus();
    window.getSelection()!.collapse(a.el, 0);
    const saved = a.getSelection();
    a.setHTML('');
    b.focus();
    return [!!saved, a.restoreSelection(saved), document.activeElement === b.el];
  })).toEqual([true, false, true]);
});

test('undoing clear restores the last selection even before selectionchange', async ({ page }) => {
  await select(page, 'Hello');
  expect(await page.evaluate(() => {
    const { a } = window.harness.editors;
    const text = a.el!.firstChild!.firstChild!;
    window.getSelection()!.setBaseAndExtent(text, 6, text, 11);
    a.clearContent();
    a.history.undo();
    return a.getSelectedText();
  })).toBe('World');
});

test('a selection ending on a soft break keeps both the paragraph and the break', async ({ page }) => {
  expect(await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setHTML('<p>ab</p><p><br>ef</p>');
    window.getSelection()!.setBaseAndExtent(a.el!.firstChild!.firstChild!, 1, a.el!.lastChild!, 1);
    return a.getSelectedText();
  })).toBe('b\n\n');
});

test('selection reads and edits stay inside one mounted editor', async ({ page }) => {
  await select(page, 'Hello');
  const saved = await page.evaluateHandle(() => window.harness.editors.a.getSelection());
  await page.click('#toggle');
  await select(page, 'second', 'second', 'b');
  expect(await page.evaluate(snapshot => {
    const { a, b } = window.harness.editors;
    a.focus();
    a.insertText('no');
    a.insertHTML('<p>no</p>');
    a.replaceSelection('no');
    return [a.restoreSelection(snapshot), a.getSelection(), a.getSelectionRect(), a.getSelectedText(), b.getSelectedText()];
  }, saved)).toEqual([false, null, null, '', 'second']);
  await page.click('#toggle');
  await expectHTML(page, '<p>Hello World</p>');
});

test('restoring a selection cannot target a document loaded by a focus listener', async ({ page }) => {
  await select(page, 'World');
  expect(await page.evaluate(() => {
    const { a, b } = window.harness.editors;
    const saved = a.getSelection();
    b.focus();
    a.el!.addEventListener('focus', () => a.setHTML('<p>New document</p>'), { once: true });
    return a.restoreSelection(saved);
  })).toBe(false);
  await expectHTML(page, '<p>New document</p>');
});
