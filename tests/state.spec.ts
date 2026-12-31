import { test, expect } from '@playwright/test';
import {
  openHarness, setContent, select, caret, expectHTML, getHTML, html, settle, newHistoryEntry,
} from './helpers';

test.beforeEach(({ page }) => openHarness(page));

const button = (command: string, toolbar = 'a') => `#toolbar-${toolbar} [data-command="${command}"]`;

test('a stable selector reads the new editor at the same revision', async ({ page }) => {
  await openHarness(page, '/tests/harness/?switchEditor');
  const switcher = page.locator('#switch-editor');
  await expect(switcher).toHaveText('Hello World');
  await switcher.dispatchEvent('click');
  await expect(switcher).toHaveText('second editor');
});

test('a revision subscription settles when its owner creates an inline extension', async ({ page }) => {
  await openHarness(page, '/tests/harness/?inlineExtension');
  await settle(page);
  const revision = page.locator('#inline-revision');
  const before = await revision.innerText();
  await expect(revision).toHaveAttribute('data-empty', 'true');
  await revision.dispatchEvent('click');
  await settle(page);
  await expect(revision).toHaveAttribute('data-empty', 'false');
  expect(Number(await revision.innerText())).toBeGreaterThan(Number(before));
  expect(await page.evaluate(() => window.harness.inlineCommits)).toBeLessThan(10);
});

test('changing a mark tag under the same extension name refreshes subscribed HTML', async ({ page }) => {
  await openHarness(page, '/tests/harness/?commandState');
  await setContent(page, '<p><mark>Apple</mark></p>');
  const status = page.locator('#empty');
  await expect(status).toHaveAttribute('data-content', '<p><mark>Apple</mark></p>');
  const changed = await page.evaluate(() => {
    const { a } = window.harness.editors;
    const before = a.revision;
    a.setOptions({ extensions: a.extensions.map(ext => ext.name === 'highlight'
      ? { ...ext, marks: [{ tag: 'span', type: 'highlight' }] } : ext) });
    return a.revision > before;
  });
  expect(changed).toBe(true);
  await expect(status).toHaveAttribute('data-content', '<p>Apple</p>');
});

test('removing a style extension updates subscribed HTML even with the same tags', async ({ page }) => {
  await openHarness(page, '/tests/harness/?commandState');
  await setContent(page, '<p style="text-align:center">Apple</p>');
  const status = page.locator('#empty');
  await expect(status).toHaveAttribute('data-content', /text-align/);
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setOptions({ extensions: a.extensions.map(ext => ext.name === 'textAlign'
      ? { ...ext, blockStyles: { 'text-align': ['left'] } } : ext) });
  });
  await expect(status).toHaveAttribute('data-content', '<p>Apple</p>');
  await page.evaluate(() => window.harness.editors.a.setOptions({ extensions: window.harness.extensions }));
  await expect(status).toHaveAttribute('data-content', /text-align/);
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setOptions({ extensions: a.extensions.filter(ext => ext.name !== 'textAlign') });
  });
  await expect(status).toHaveAttribute('data-content', '<p>Apple</p>');
});

test('a same-name extension can change its toolbar commands and active state', async ({ page }) => {
  await openHarness(page, '/tests/harness/?commandState');
  const bold = page.locator(button('toggleBold'));
  const configure = (mode: 'none' | 'action' | 'toggle' | 'inactive') => page.evaluate(mode => {
    const { editors: { a }, extensions } = window.harness;
    const format = extensions.find(ext => ext.name === 'bold')!;
    a.setOptions({ extensions: [{
      ...format,
      commands: mode === 'none' ? {} : format.commands,
      isActive: mode === 'inactive' ? () => false : mode === 'toggle' ? format.isActive : undefined,
    }] });
  }, mode);
  await configure('none');
  await setContent(page, '<p><strong>Rice</strong></p>');
  await select(page, 'Rice');
  await expect(bold).toBeDisabled();
  await configure('action');
  await expect(bold).toBeEnabled();
  await expect(bold).not.toHaveAttribute('aria-pressed');
  await configure('toggle');
  await expect(bold).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#empty')).toHaveAttribute('data-bold', 'true');
  await configure('inactive');
  await expect(bold).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#empty')).toHaveAttribute('data-bold', 'false');
  await configure('none');
  await expect(bold).toBeDisabled();
});

test('toolbar state follows the caret and clears when the selection leaves', async ({ page }) => {
  await setContent(page, '<p>a<strong>bold</strong></p>');
  await caret(page, 'bold', 2);
  await expect(page.locator(button('toggleBold'))).toHaveAttribute('aria-pressed', 'true');
  await caret(page, 'a');
  await expect(page.locator(button('toggleBold'))).toHaveAttribute('aria-pressed', 'false');
  await caret(page, 'bold', 2);
  await page.click('#outside');
  await expect(page.locator(button('toggleBold'))).toHaveAttribute('aria-pressed', 'false');
});

for (const reason of ['unmounting the field', 'removing the extension']) {
  test(`toolbar state clears after ${reason} without a selection change`, async ({ page }) => {
    const bold = page.locator(button('toggleBold'));
    await setContent(page, '<p><strong>bold</strong></p>');
    await select(page, 'bold');
    await expect(bold).toHaveAttribute('aria-pressed', 'true');

    if (reason === 'unmounting the field') {
      await page.locator('#toggle').dispatchEvent('click');
      await expect(page.locator('.editor-a')).toHaveCount(0);
    } else {
      await page.evaluate(() => window.harness.editors.a.setOptions({ extensions: [] }));
    }
    await expect(bold).toHaveAttribute('aria-pressed', 'false');
  });
}

test('clicking a toolbar button applies the command to the kept selection', async ({ page }) => {
  await setContent(page, '<p>hello world</p>');
  await select(page, 'world');
  await page.click(button('toggleBold'));
  await expectHTML(page, '<p>hello <strong>world</strong></p>');
  await expect(page.locator(button('toggleBold'))).toHaveAttribute('aria-pressed', 'true');
});

test('an empty selection event during focus transfer keeps the last text selection', async ({ page }) => {
  await select(page, 'World');
  await settle(page);
  const bold = page.locator(button('toggleBold'));
  await bold.evaluate(element => {
    getSelection()!.removeAllRanges();
    document.dispatchEvent(new Event('selectionchange'));
    element.focus();
  });
  await bold.press('Enter');
  expect(await getHTML(page)).toBe('<p>Hello <strong>World</strong></p>');
});

test('a toolbar button focuses on first use while direct commands leave other fields alone', async ({ page }) => {
  const heading = page.locator(button('setHeading:2'));
  await page.locator('#outside').click();
  await page.evaluate(() => window.harness.editors.a.execute('setHeading', 2));
  await expect(page.locator('.editor-a')).not.toBeFocused();
  await expectHTML(page, '<p>Hello World</p>');
  await heading.press('Enter');
  await expect(page.locator('.editor-a')).toBeFocused();
  await expectHTML(page, '<h2>Hello World</h2>');
  await expect(heading).toHaveAttribute('aria-pressed', 'true');
});

test('only the table button creates a caret when another editor has the selection', async ({ page }) => {
  await select(page, 'second', 'second', 'b');
  await page.evaluate(() => {
    const { editors: { a }, Table } = window.harness;
    a.setOptions({ extensions: [Table] });
    a.execute('insertTable');
  });
  await expect(page.locator('.editor-b')).toBeFocused();
  expect(await page.evaluate(() => window.harness.editors.b.getSelectedText())).toBe('second');
  await expectHTML(page, '<p>Hello World</p>');

  const insert = page.locator(button('insertTable'));
  await insert.click();
  await expect(page.locator('.editor-a')).toBeFocused();
  await expect(page.locator('.editor-a td')).toHaveCount(4);
  await expect(insert).toBeDisabled();
  await page.keyboard.insertText('Tea');
  await expect(page.locator('.editor-a td').first()).toHaveText('Tea');
});

test('toolbar buttons track read-only mode and the mounted field', async ({ page }) => {
  const heading = page.locator(button('setHeading:2'));
  await expect(heading).toBeEnabled();
  await page.click('#read-only');
  await expect(heading).toBeDisabled();
  await page.click('#read-only');
  await expect(heading).toBeEnabled();
  await page.click('#toggle');
  await expect(heading).toBeDisabled();
  await page.click('#toggle');
  await heading.click();
  await expectHTML(page, '<h2>Hello World</h2>');
});

test('replacing the document clears formatting set by a removed control on blur', async ({ page }) => {
  const active = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setOptions({ extensions: [...a.extensions, { name: 'button', marks: [{ tag: 'button', type: 'button' }] }] });
    a.setHTML('<p>Hello<button>inside</button></p>');
    const root = a.el!;
    const button = root.querySelector('button')!;
    button.focus();
    button.addEventListener('blur', () => {
      getSelection()!.collapse(root, 0);
      a.execute('toggleBold');
    });
    a.setHTML('<p>Another</p>');
    return a.isActive('toggleBold');
  });
  expect(active).toBe(false);
  await expectHTML(page, '<p>Another</p>');
});

test('rejecting an edit respects formatting cleared by a focus listener', async ({ page }) => {
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setOptions({ maxLength: 5 });
    a.setHTML('<p>Hello</p>');
  });
  await caret(page, 'Hello');
  const bold = page.locator(button('toggleBold'));
  await bold.click();
  await expect(bold).toHaveAttribute('aria-pressed', 'true');
  const active = await page.evaluate(() => {
    const { a } = window.harness.editors;
    const text = a.el!.firstChild!.firstChild as Text;
    document.querySelector<HTMLButtonElement>('#toggle')!.focus();
    a.el!.addEventListener('focus', () => {
      a.setEditable(false);
      a.setEditable(true);
    }, { once: true });
    a.change(() => text.appendData('!'));
    return a.isActive('toggleBold');
  });
  expect(active).toBe(false);
  await expectHTML(page, '<p>Hello</p>');
});

test('a toolbar command uses the focused checkbox instead of the previous caret', async ({ page }) => {
  await page.evaluate(() => {
    const { editors: { a }, TaskList } = window.harness;
    a.setOptions({ extensions: [TaskList] });
    a.setHTML('<ul><li data-checked="false">Tea</li><li data-checked="false">Coffee</li></ul>');
  });
  await caret(page, 'Tea');
  const tasks = page.locator('.editor-a input');
  const checked = page.locator(button('toggleTaskChecked'));
  const list = page.locator(button('toggleTaskList'));
  await tasks.last().focus();
  await checked.click();
  await expect(tasks.last()).toBeChecked();
  await expect(tasks.first()).not.toBeChecked();

  await caret(page, 'Tea');
  await tasks.last().focus();
  await checked.focus();
  await expect(checked).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Enter');
  await expect(tasks.last()).not.toBeChecked();
  await expect(tasks.first()).not.toBeChecked();

  await tasks.last().focus();
  await expect(list).toHaveAttribute('aria-pressed', 'true');
  await list.click();
  await expect(page.locator('.editor-a li')).toHaveText('Tea');
  await expect(page.locator('.editor-a p')).toHaveText('Coffee');
});

test('a checkbox snapshot cannot apply a toolbar command to a document loaded on focus', async ({ page }) => {
  await page.evaluate(() => {
    const { editors: { a }, TaskList } = window.harness;
    a.setOptions({ extensions: [TaskList] });
    a.setHTML('<ul><li data-checked="false">Tea</li></ul>');
    a.el!.addEventListener('focus', () => a.setHTML('<ul><li data-checked="false">Coffee</li></ul>'), { once: true });
  });
  await page.locator('.editor-a input').focus();
  const checked = page.locator(button('toggleTaskChecked'));
  await checked.focus();
  await expect(checked).toBeEnabled();
  await page.keyboard.press('Enter');
  await expect(page.locator('.editor-a li')).toHaveText('Coffee');
  await expect(page.locator('.editor-a input')).not.toBeChecked();
});

for (const reason of ['composition', 'redirected focus']) {
  test('a custom toolbar action respects ' + reason, async ({ page }) => {
    await select(page, 'World');
    const action = page.locator(button('custom'));
    if (reason === 'redirected focus') await action.focus();
    await page.evaluate(reason => {
      const { a, b } = window.harness.editors;
      a.el!.addEventListener('toolbar-action', () => { a.el!.dataset.ran = 'true'; });
      if (reason === 'composition') a.el!.dispatchEvent(new CompositionEvent('compositionstart'));
      else a.el!.addEventListener('focus', () => b.focus(), { once: true });
    }, reason);
    await action.click();
    await expect(page.locator('.editor-a')).not.toHaveAttribute('data-ran');
    if (reason === 'redirected focus') await expect(page.locator('.editor-b')).toBeFocused();
  });
}

test('a focus listener can lock the editor before the toolbar runs a command', async ({ page }) => {
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.el!.addEventListener('focus', () => a.setEditable(false), { once: true });
  });
  const heading = page.locator(button('setHeading:2'));
  await heading.click();
  await expect(heading).toBeDisabled();
  await expectHTML(page, '<p>Hello World</p>');
});

for (const saved of [true, false]) {
  test(`a toolbar action respects DOM edits made on focus (saved selection: ${saved})`, async ({ page }) => {
    if (saved) await select(page, 'World');
    const heading = page.locator(button('setHeading:2'));
    await heading.focus();
    await page.evaluate(() => {
      const root = window.harness.editors.a.el!;
      root.addEventListener('focus', () => {
        root.innerHTML = '<p>Other</p>';
        getSelection()!.collapse(root.firstChild!.firstChild, 0);
      }, { once: true });
    });
    await heading.press('Enter');
    await expectHTML(page, '<p>Other</p>');
  });

  test(`a toolbar action cannot edit a document loaded on focus (saved selection: ${saved})`, async ({ page }) => {
    if (saved) await select(page, 'World');
    const heading = page.locator(button('setHeading:2'));
    await heading.focus();
    await page.evaluate(() => {
      const { a } = window.harness.editors;
      a.el!.addEventListener('focus', () => a.setHTML('<p>Another article</p>'), { once: true });
    });
    await heading.press('Enter');
    await expectHTML(page, '<p>Another article</p>');
  });
}

test('the paragraph button is not pressed for a code block or a mixed selection', async ({ page }) => {
  await setContent(page, '<pre>code</pre><p>body</p>');
  const paragraph = page.locator(button('removeHeading'));
  await caret(page, 'body');
  await expect(paragraph).toHaveAttribute('aria-pressed', 'true');
  await caret(page, 'code');
  await expect(paragraph).toHaveAttribute('aria-pressed', 'false');
  await select(page, 'code', 'body');
  await expect(paragraph).toHaveAttribute('aria-pressed', 'false');
  await paragraph.click();
  await expectHTML(page, '<p>code</p><p>body</p>');
});

test('typing does not re-render the component that owns the editor', async ({ page }) => {
  await setContent(page, '<p>abc</p>');
  await caret(page, 'abc');
  await settle(page);
  const before = await page.evaluate(() => window.harness.commits);
  await page.keyboard.type('hello');
  await page.keyboard.press('ArrowLeft');
  await settle(page);
  expect(await page.evaluate(() => window.harness.commits)).toBe(before);
});

test('a command without a selection in the editor reports no change', async ({ page }) => {
  await setContent(page, '<p>abc</p>');
  await page.waitForTimeout(50);
  await page.evaluate(() => window.getSelection()!.removeAllRanges());
  const before = await page.evaluate(() => window.harness.changes.a.length);
  await page.evaluate(() => window.harness.editors.a.execute('toggleBold'));
  await page.waitForTimeout(100);
  expect(await page.evaluate(() => window.harness.changes.a.length)).toBe(before);
});

test('one editor never edits another', async ({ page }) => {
  await select(page, 'second', 'second', 'b');
  await page.click(button('toggleBold', 'a'));
  await expect(page.locator('.editor-a')).toBeFocused();
  await settle(page);
  expect(await html(page, 'b')).toBe('<p>second editor</p>');
  expect(await html(page, 'a')).toBe('<p>Hello World</p>');
  await page.click(button('toggleBold', 'b'));
  await expectHTML(page, '<p><strong>second</strong> editor</p>', 'b');
});

test('moving focus to a toolbar by keyboard keeps the range and discards stale selections', async ({ page }) => {
  const bold = page.locator(button('toggleBold'));
  await select(page, 'World');
  await bold.press('Space');
  await expectHTML(page, '<p>Hello <strong>World</strong></p>');
  await bold.focus();
  await page.evaluate(() => window.harness.editors.a.setHTML('<p>New article</p>'));
  await expect(bold).toHaveAttribute('aria-pressed', 'false');
  await bold.press('Enter');
  await expectHTML(page, '<p>New article</p>');
  await expect(page.locator('.editor-a')).toBeFocused();
});

test('a custom mark named link reports its toggle state', async ({ page }) => {
  await openHarness(page, '/tests/harness/?customLink');
  const link = page.locator(button('toggleLink'));
  await select(page, 'World');
  await link.click();
  await expectHTML(page, '<p>Hello <a>World</a></p>');
  await expect(link).toHaveAttribute('aria-pressed', 'true');
  await link.click();
  await expectHTML(page, '<p>Hello World</p>');
  await expect(link).toHaveAttribute('aria-pressed', 'false');
});

test('built-in actions and custom selectors remember a selection across keyboard focus changes', async ({ page }) => {
  await openHarness(page, '/tests/harness/?selectionButtons');
  const clear = page.locator(button('clearFormatting'));
  const unlink = page.locator(button('removeLink'));
  const selected = page.locator(button('selected'));
  const bold = page.locator(button('toggleBold'));
  await setContent(page, '<p><a href="https://example.com">link</a> <strong>World</strong></p>');
  await caret(page, 'link', 1);
  await expect(unlink).toBeEnabled();
  await expect(unlink).not.toHaveAttribute('aria-pressed');
  await expect(clear).toBeDisabled();
  await expect(selected).toBeDisabled();
  await select(page, 'World');
  await expect(unlink).toBeDisabled();
  await expect(clear).toBeEnabled();
  await expect(selected).toHaveAttribute('aria-pressed', 'true');
  await bold.focus();
  await page.locator('#toggle').focus();
  await page.evaluate(() => getSelection()!.removeAllRanges());
  await expect(selected).toBeDisabled();
  await bold.focus();
  await page.keyboard.press('Shift+Tab');
  await expect(selected).toBeFocused();
  await expect(selected).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Shift+Tab');
  await expect(clear).toBeFocused();
  await page.keyboard.press('Enter');
  await expectHTML(page, '<p><a href="https://example.com">link</a> World</p>');
  await bold.focus();
  await page.evaluate(() => window.harness.editors.a.setOptions({ extensions: [] }));
  await expect(bold).toBeDisabled();
});

test('the document survives unmounting the editable area', async ({ page }) => {
  await setContent(page, '<p>abc</p>');
  await caret(page, 'abc');
  await newHistoryEntry(page);
  await page.keyboard.type('X');
  await newHistoryEntry(page);

  await page.click('#toggle');
  await expect(page.locator('.editor-a')).toHaveCount(0);
  expect(await getHTML(page)).toBe('<p>abcX</p>');

  await page.click('#undo');
  expect(await getHTML(page)).toBe('<p>abc</p>');

  await page.click('#toggle');
  await expectHTML(page, '<p>abc</p>');
});

test('nothing is reported while an IME composition is in progress', async ({ page }) => {
  await setContent(page, '<p>안녕</p>');
  await caret(page, '안녕');
  await page.waitForTimeout(50);
  const count = () => page.evaluate(() => window.harness.changes.a.length);
  const before = await count();

  await page.evaluate(() => {
    document.querySelector('.editor-a')!.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    document.execCommand('insertText', false, '하');
  });
  await page.waitForTimeout(100);
  expect(await count()).toBe(before);

  await page.evaluate(() => {
    document.querySelector('.editor-a')!.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '하' }));
  });
  await expect.poll(count).toBe(before + 1);
  expect(await getHTML(page)).toBe('<p>안녕하</p>');
});

test('a pending change waits for composition and reports only the committed document', async ({ page }) => {
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setHTML('<p>안녕</p>', { history: false });
    const root = a.el!;
    root.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    root.firstChild!.firstChild!.textContent = '안녕ㅎ';
  });
  await settle(page);
  expect(await page.evaluate(() => window.harness.changes.a)).toEqual([]);
  expect(await page.evaluate(() => window.harness.jsonChanges)).toEqual([]);

  await page.evaluate(() => {
    const root = window.harness.editors.a.el!;
    root.firstChild!.firstChild!.textContent = '안녕하';
    root.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '하' }));
  });
  await settle(page);
  expect(await page.evaluate(() => window.harness.changes.a)).toEqual(['<p>안녕하</p>']);
  expect(await page.evaluate(() => window.harness.jsonChanges)).toEqual([
    await page.evaluate(() => window.harness.editors.a.getJSON()),
  ]);
});

// Emulated WebKit does not deliver this tap to the toolbar button.
test('tapping a toolbar button applies the command to the kept selection', { tag: '@mobile-chrome' }, async ({ page }) => {
  await setContent(page, '<p>hello world</p>');
  await select(page, 'world');
  await page.tap(button('toggleBold'));
  await expectHTML(page, '<p>hello <strong>world</strong></p>');
});
