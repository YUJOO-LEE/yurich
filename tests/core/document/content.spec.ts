import { test, expect, type Page } from '@playwright/test';
import { openHarness, setContent, caret, select, expectHTML, getHTML, settle, newHistoryEntry, undoKey } from '../../harness/helpers';

test.beforeEach(({ page }) => openHarness(page));

const setHTML = async (page: Page, html: string, options?: { history?: boolean }) => {
  await page.evaluate(([value, opts]) => {
    window.harness.editors.a.setHTML(value as string, opts as { history?: boolean } | undefined);
  }, [html, options] as const);
  await settle(page);
};

const canUndo = (page: Page) => page.evaluate(() => window.harness.editors.a.history.canUndo());

test('text insertion escapes markup, preserves newlines and places the caret after the text', async ({ page }) => {
  await caret(page, 'Hello');
  await page.evaluate(() => window.harness.editors.a.insertText('<b>\r\n한글'));
  await expectHTML(page, '<p>Hello&lt;b&gt;<br>한글 World</p>');
  await page.keyboard.type('!');
  await expectHTML(page, '<p>Hello&lt;b&gt;<br>한글! World</p>');
});

test('HTML insertion uses the paste schema and undoes as a single edit', async ({ page }) => {
  await select(page, 'World');
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.insertHTML('<script>no</script>');
    a.insertHTML('<b onclick="bad()">Yes</b><span>!</span>');
  });
  await expectHTML(page, '<p>Hello <strong>Yes</strong>!</p>');
  await undoKey(page);
  await expectHTML(page, '<p>Hello World</p>');
  expect(await canUndo(page)).toBe(false);
  await page.evaluate(() => window.harness.editors.a.insertHTML('<h2>Title</h2><p>Next</p>'));
  await expectHTML(page, '<p>Hello </p><h2>Title</h2><p>Next</p>');
});

test('replaceSelection only replaces a range, including deletion by empty text', async ({ page }) => {
  await caret(page, 'Hello');
  await page.evaluate(() => window.harness.editors.a.replaceSelection('noop'));
  expect(await canUndo(page)).toBe(false);
  await select(page, 'World');
  await page.evaluate(() => window.harness.editors.a.replaceSelection('<x>'));
  await expectHTML(page, '<p>Hello &lt;x&gt;</p>');
  await select(page, ' <x>');
  await page.evaluate(() => window.harness.editors.a.replaceSelection(''));
  await expectHTML(page, '<p>Hello</p>');
});

test('reading and replacing across paragraphs preserves line breaks and joins the remaining text', async ({ page }) => {
  const original = '<p>one<br>two</p><p>three</p>';
  await setHTML(page, original);
  await select(page, 'ne', 'thr');
  expect(await page.evaluate(() => window.harness.editors.a.getSelectedText())).toBe('ne\ntwo\nthr');
  await page.evaluate(() => window.harness.editors.a.replaceSelection('X'));
  await expectHTML(page, '<p>oXee</p>');
  await undoKey(page);
  await expectHTML(page, original);
});

test('successive inline edits keep the caret before the unselected suffix', async ({ page }) => {
  await setHTML(page, '<p><strong>abc</strong></p>', { history: false });
  await select(page, 'b');
  const result = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.replaceSelection('X');
    a.history.undo();
    const restored = a.getSelectedText();
    a.history.redo();
    a.insertHTML('Y');
    a.insertText('Z');
    return [restored, a.getHTML()];
  });
  expect(result).toEqual(['b', '<p><strong>aXYZc</strong></p>']);
});

for (const [original, updated] of [
  ['<ul><li>one</li><li>two</li><li>three</li></ul>', '<ul><li>oXo</li><li>three</li></ul>'],
  ['<h2>one</h2><p>two</p>', '<h2>oXo</h2>'],
  ['<p>one</p><blockquote><p>two</p></blockquote>', '<p>oX</p><blockquote><p>o</p></blockquote>'],
  ['<blockquote><p>one</p></blockquote><p>two</p>', '<blockquote><p>oX</p></blockquote><p>o</p>'],
]) {
  test('replacement preserves unselected content across ' + original, async ({ page }) => {
    await setHTML(page, original, { history: false });
    await select(page, 'ne', 'tw');
    const result = await page.evaluate(() => {
      const { a } = window.harness.editors;
      a.replaceSelection('X');
      const html = a.getHTML();
      a.insertText('!');
      const continued = a.getHTML();
      a.history.undo();
      a.history.undo();
      return [html, continued, a.getHTML(), a.getSelectedText()];
    });
    expect(result).toEqual([updated, updated.replace('X', 'X!'), original, 'ne\ntw']);
  });
}

test('editing a text node refreshes both cached formats and records the edit', async ({ page }) => {
  await setHTML(page, '<p><strong>ab</strong></p><p>cd</p>', { history: false });
  const result = await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.getHTML();
    a.getJSON();
    const text = a.el!.querySelector('strong')!.firstChild!;
    text.nodeValue = 'edited';
    const html = a.getHTML();
    const json = a.getJSON();
    a.history.undo();
    return { html, json, restored: a.getHTML() };
  });
  expect(result.html).toBe('<p><strong>edited</strong></p><p>cd</p>');
  expect(result.json.content[0].content?.[0].text).toBe('edited');
  expect(result.restored).toBe('<p><strong>ab</strong></p><p>cd</p>');
});

test('deleting all formatted text removes empty marks from the document', async ({ page }) => {
  await setHTML(page, '<p>a<strong><em>X</em></strong>b</p>');
  await select(page, 'X');
  await page.evaluate(() => window.harness.editors.a.replaceSelection(''));
  expect(await getHTML(page)).toBe('<p>ab</p>');
  await page.evaluate(() => window.harness.editors.a.insertText('!'));
  await expectHTML(page, '<p>a!b</p>');
});

test('deleting across two list items keeps the caret between their surviving halves', async ({ page }) => {
  await setHTML(page, '<ul><li>ab</li><li>cd</li></ul>');
  await select(page, 'b', 'c');
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.replaceSelection('');
    a.history.undo();
    a.history.redo();
    a.insertText('!');
  });
  await expectHTML(page, '<ul><li>a!d</li></ul>');
});

test('pasting the surrounding format keeps the next character after the inserted text', async ({ page }) => {
  await setHTML(page, '<p><strong>ab</strong></p>');
  await caret(page, 'ab', 1);
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.insertHTML('<strong>X</strong>');
    a.insertText('!');
  });
  await expectHTML(page, '<p><strong>aX!b</strong></p>');
});

test('inserting an empty string at a caret creates no block or history entry', async ({ page }) => {
  expect(await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setHTML('', { history: false });
    a.focus();
    a.insertText('');
    return [a.getHTML(), a.history.canUndo()];
  })).toEqual(['', false]);
});

test('successive insertions in an empty document stay on the same line', async ({ page }) => {
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.clearContent();
    a.focus();
    a.insertText('A');
    a.insertText('!');
  });
  await expectHTML(page, '<p>A!</p>');
});

test('a trailing newline in an empty editor keeps the caret inside its paragraph', async ({ page }) => {
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.clearContent();
    a.focus();
    a.insertText('A\n');
    a.insertText('!');
  });
  await expectHTML(page, '<p>A<br>!</p>');
});

test('a deletion between identical marks keeps typing at the join', async ({ page }) => {
  await setHTML(page, '<p><strong>ab</strong>x<strong>cd</strong></p>');
  await select(page, 'x');
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.replaceSelection('');
    a.insertText('!');
  });
  await expectHTML(page, '<p><strong>ab!cd</strong></p>');
});

test('deleting into a matching mark leaves the caret before the remaining suffix', async ({ page }) => {
  await setHTML(page, '<p><strong>ab</strong>cd<strong>ef</strong></p>');
  await select(page, 'cd', 'e');
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.replaceSelection('');
    a.insertText('!');
  });
  await expectHTML(page, '<p><strong>ab!f</strong></p>');
});

test('deleting the first formatted paragraph keeps typing before the next paragraph suffix', async ({ page }) => {
  await setHTML(page, '<p><strong>ab</strong></p><p><strong>cd</strong></p>');
  await select(page, 'ab', 'c');
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.replaceSelection('');
    a.insertText('!');
  });
  expect(await page.evaluate(() => window.harness.editors.a.getText())).toBe('!d');
});

test('a trailing line break accepts native typing on the new line', async ({ page }) => {
  await caret(page, 'World');
  await page.evaluate(() => window.harness.editors.a.insertText('X\n'));
  expect(await page.evaluate(() => window.harness.editors.a.getText())).toBe('Hello WorldX\n');
  await page.keyboard.type('!');
  expect(await page.evaluate(() => window.harness.editors.a.getText())).toBe('Hello WorldX\n!');
});

for (const [breaks, tail] of [['\n', ''], ['\n', 'c'], ['\n\n', 'c']]) {
  test(`bold text followed by "${tail}" preserves ${breaks.length} line breaks`, async ({ page }) => {
    await setHTML(page, '<p><strong>ab</strong>' + tail + '</p>');
    await caret(page, 'ab');
    await page.evaluate(value => window.harness.editors.a.insertText('X' + value), breaks);
    const prefix = 'abX' + breaks;
    expect(await page.evaluate(() => window.harness.editors.a.getText())).toBe(prefix + tail);
    await page.keyboard.type('!');
    expect(await page.evaluate(() => window.harness.editors.a.getText())).toBe(prefix + '!' + tail);
  });
}

test('a break after a removed mark keeps the next insertion before the suffix', async ({ page }) => {
  await setHTML(page, '<p>a<strong>b</strong>c</p>');
  await select(page, 'b', { text: 'c', at: 0 });
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.replaceSelection('X\n');
    a.insertText('!');
  });
  await expectHTML(page, '<p>aX<br>!c</p>');
});

for (const suffix of ['<blockquote>cd<p>ef</p></blockquote>', '<pre>cd\nef</pre>']) {
  test('replacing into a structured block preserves ' + suffix, async ({ page }) => {
    await setHTML(page, '<p>ab</p>' + suffix);
    await select(page, 'b', 'c');
    const edited = '<p>aX</p>' + suffix.replace('cd', 'd');
    await page.evaluate(() => window.harness.editors.a.replaceSelection('X'));
    await expectHTML(page, edited);
    expect(await getHTML(page)).toBe(edited);
    await page.evaluate(() => {
      const { a } = window.harness.editors;
      a.history.undo();
      a.history.redo();
    });
    await expectHTML(page, edited);
  });
}

test('focus allows insertion into an empty editor and a trailing newline keeps the caret before the tail', async ({ page }) => {
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.clearContent();
    a.focus();
    a.insertText('abc');
  });
  await expectHTML(page, '<p>abc</p>');
  await caret(page, 'abc', 1);
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.insertText('x\n');
    a.insertText('y');
  });
  await expectHTML(page, '<p>ax<br>ybc</p>');
});

test('getText reads inline formatting, breaks, empty lines and nested blocks even after unmount', async ({ page }) => {
  await setHTML(page, '<h1>한글</h1><p>a<strong>b</strong><br>c</p><p><br></p><ul><li>d<ul><li>e</li></ul></li><li>f</li></ul>');
  for (const mounted of [true, false]) {
    if (!mounted) await page.click('#toggle');
    expect(await page.evaluate(() => window.harness.editors.a.getText())).toBe('한글\nab\nc\n\nd\ne\nf');
  }
});

test('getText reads edits made between notifications without splitting a change', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { a } = window.harness.editors;
    const values = [a.getText()];
    const word = a.el!.firstChild!.firstChild!;
    a.change(() => {
      word.nodeValue = 'one';
      values.push(a.getText());
      word.nodeValue = 'two';
      values.push(a.getText());
    });
    values.push(a.getText());
    word.nodeValue = 'three';
    values.push(a.getText());
    a.history.undo();
    values.push(a.getText());
    a.history.undo();
    values.push(a.getText());
    return values;
  });
  expect(result).toEqual(['Hello World', 'one', 'two', 'two', 'three', 'two', 'Hello World']);
});

test('moving the selection notifies subscribers without checking the placeholder again', async ({ page }) => {
  await caret(page, 'Hello');
  const result = await page.evaluate(() => {
    const { a } = window.harness.editors;
    const isEmpty = a.isEmpty;
    let checks = 0;
    let notifications = 0;
    const unsubscribe = a.subscribe(() => notifications++);
    a.isEmpty = () => {
      checks++;
      return isEmpty();
    };
    getSelection()!.collapse(a.el!.firstChild!.firstChild!, 1);
    document.dispatchEvent(new Event('selectionchange'));
    unsubscribe();
    a.isEmpty = isEmpty;
    return { checks, notifications };
  });
  expect(result).toEqual({ checks: 0, notifications: 1 });
});

test('clearing and undoing update the placeholder without serializing it', async ({ page }) => {
  const field = page.locator('.editor-a');
  await expect(field).toHaveAttribute('aria-placeholder', 'Write here');
  await expect(field).not.toHaveAttribute('data-empty');
  await page.evaluate(() => window.harness.editors.a.clearContent());
  await expect(field).toHaveAttribute('data-empty');
  expect(await page.evaluate(() => {
    const { a } = window.harness.editors;
    return [a.getText(), a.getHTML(), a.getJSON().content, a.isEmpty()];
  })).toEqual(['', '', [], true]);
  await page.click('#undo');
  await expectHTML(page, '<p>Hello World</p>');
  await expect(field).not.toHaveAttribute('data-empty');
  await page.click('#redo');
  await expect(field).toHaveAttribute('data-empty');
  await setHTML(page, '<p> </p>', { history: false });
  await expect(field).not.toHaveAttribute('data-empty');
  await setHTML(page, '<p><br></p>');
  await expect(field).toHaveAttribute('data-empty');
  await field.click();
  await page.keyboard.type('test');
  await expect(field).not.toHaveAttribute('data-empty');
});

test('the editor mounts, replaces HTML, and lifts quotes with Chrome 85 DOM APIs', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const entry = '/src/core/editor.ts';
    const { createEditor } = await import(entry) as typeof import('../../../src/core/editor');
    const extensionsEntry = '/src/extensions/built-in/blocks.ts';
    const { Blockquote } = await import(extensionsEntry) as typeof import('../../../src/extensions/built-in/blocks');
    const host = document.body.appendChild(document.createElement('div'));
    const editor = createEditor({ extensions: [Blockquote], initialValue: '<p>initial</p>' });
    const modernAPIs = [
      [Element.prototype, 'replaceChildren'], [Array.prototype, 'at'], [Object, 'hasOwn'],
      [Document, 'parseHTML'], [Element.prototype, 'setHTML'],
    ] as const;
    const descriptors = modernAPIs.map(([target, key]) => Object.getOwnPropertyDescriptor(target, key));
    for (const [target, key] of modernAPIs) Reflect.deleteProperty(target, key);
    try {
      editor.mount(host);
      const initial = editor.getHTML();
      editor.setHTML('<p>replacement</p>');
      const replacement = editor.getHTML();
      editor.history.undo();
      const restored = editor.getHTML();
      editor.setHTML('<blockquote><p>quoted</p><p>kept</p></blockquote>');
      const first = host.querySelector('blockquote p');
      window.getSelection()!.collapse(first, 0);
      editor.execute('toggleBlockquote');
      return { initial, replacement, restored, lifted: editor.getHTML() };
    } finally {
      modernAPIs.forEach(([target, key], index) => {
        const descriptor = descriptors[index];
        if (descriptor) Object.defineProperty(target, key, descriptor);
      });
      editor.unmount();
      editor.destroy();
      host.remove();
    }
  });

  expect(result).toEqual({
    initial: '<p>initial</p>',
    replacement: '<p>replacement</p>',
    restored: '<p>initial</p>',
    lifted: '<p>quoted</p><blockquote><p>kept</p></blockquote>',
  });
});

test('setHTML replaces the document as one undo step', async ({ page }) => {
  await setContent(page, '<p>old</p>');
  await newHistoryEntry(page);
  await setHTML(page, '<h1>New</h1><p>body</p>');
  await expectHTML(page, '<h1>New</h1><p>body</p>');

  await caret(page, 'body');
  await undoKey(page);
  await expectHTML(page, '<p>old</p>');
});

test('setHTML with history off starts a fresh history', async ({ page }) => {
  await setContent(page, '<p>old</p>');
  await newHistoryEntry(page);
  await setHTML(page, '<p>loaded</p>', { history: false });
  await expectHTML(page, '<p>loaded</p>');
  expect(await canUndo(page)).toBe(false);
  await expect(page.locator('#undo')).toBeDisabled();
});

test('a rejected document replacement preserves the pending typing format', async ({ page }) => {
  await setHTML(page, '<p>hello</p>', { history: false });
  await page.evaluate(() => {
    const editor = window.harness.editors.a;
    editor.setOptions({ extensions: [...editor.extensions, {
      name: 'citation',
      marks: [{ tag: 'cite', type: 'citation', attrs: {
        title() { throw new Error('Attribute validation failed'); },
      } }],
    }] });
  });
  await caret(page, 'hello');

  const result = await page.evaluate(() => {
    const editor = window.harness.editors.a;
    const { canUndo } = editor.history;
    editor.execute('toggleBold');
    return [true, false].map(history => {
      try {
        editor.setHTML('<p><cite title="source">replacement</cite></p>', { history });
        throw new Error('Expected the replacement to fail');
      } catch (error) {
        if (!(error instanceof Error) || error.message !== 'Attribute validation failed') throw error;
      }
      return { html: editor.getHTML(), bold: editor.isMarkActive('strong'), canUndo: canUndo() };
    });
  });

  expect(result).toEqual(Array(2).fill({ html: '<p>hello</p>', bold: true, canUndo: false }));
  await page.keyboard.type('!');
  await expectHTML(page, '<p>hello<strong>!</strong></p>');
});

test('setHTML goes through the sanitizer and the document rules', async ({ page }) => {
  await setHTML(page, 'loose <b>text</b><img src=x onerror="window.__xss=1"><script>window.__xss=2</script>');
  await page.waitForTimeout(100);
  await expectHTML(page, '<p>loose <strong>text</strong></p>');
  expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
});

test('setHTML reports the change once', async ({ page }) => {
  await page.waitForTimeout(50);
  const before = await page.evaluate(() => window.harness.changes.a.length);
  await setHTML(page, '<p>reported</p>', { history: false });
  await expect.poll(() => page.evaluate(() => window.harness.changes.a.length)).toBe(before + 1);
  expect(await page.evaluate(() => window.harness.changes.a.at(-1))).toBe('<p>reported</p>');
});

test('setHTML works while the editable area is unmounted', async ({ page }) => {
  await page.click('#toggle');
  await expect(page.locator('.editor-a')).toHaveCount(0);
  await setHTML(page, '<p>while hidden</p>');
  expect(await getHTML(page)).toBe('<p>while hidden</p>');
  await page.click('#toggle');
  await expectHTML(page, '<p>while hidden</p>');
});
