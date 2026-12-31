import { test, expect } from '@playwright/test';
import type { MarkdownEditorInstance } from '../../../src';
import { getHTML, paste, undo } from '../../harness/helpers';
import { mention, openSuggestions } from './fixtures';

test('select, backspace once, undo and type next to the restored mention', async ({ page }) => {
  const editor = await openSuggestions(page);
  await page.keyboard.insertText('@유');
  const option = page.getByRole('option', { name: '유주', selected: true });
  await expect(option).toBeVisible();
  await expect(editor).toHaveAttribute('aria-activedescendant', (await option.getAttribute('id'))!);
  await page.keyboard.press('Enter');
  expect(await getHTML(page)).toBe('<p>' + mention + '</p>');
  expect(await page.evaluate(() => window.harness.editors.a.getCharacterCount())).toBe(3);
  await page.keyboard.press('Backspace');
  await expect(editor).toHaveText('');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(editor).not.toHaveAttribute('aria-controls');
  await undo(page);
  expect(await getHTML(page)).toBe('<p>' + mention + '</p>');
  await page.keyboard.insertText('님');
  expect(await getHTML(page)).toBe('<p>' + mention + '님</p>');
});

test('repeated mentions, JSON, hostile markup, plain spans and character limits', async ({ page }) => {
  await openSuggestions(page);
  const doc = await page.evaluate(mention => {
    const a = window.harness.editors.a;
    a.setHTML('<p><span contenteditable="false">hello</span>' + mention.repeat(2) +
      '<span onclick="alert(1)" data-mention-id="oops">wrong</span></p>');
    return a.getJSON();
  }, mention);
  expect(await getHTML(page)).toBe('<p>hello' + mention.repeat(2) + 'wrong</p>');
  expect(doc.content[0].content?.[1]).toMatchObject({
    text: '@유주', marks: [{ type: 'mention', attrs: { 'data-mention-id': '42' } }],
  });
  await page.evaluate(() => {
    const a = window.harness.editors.a;
    a.setHTML('<p>👩‍💻</p>');
    a.setOptions({ maxLength: 3 });
    getSelection()!.collapse(a.el!.firstChild!, 1);
  });
  await paste(page, { html: mention });
  expect(await getHTML(page)).toBe('<p>👩‍💻@유</p>');
});

test('insertMention without a menu escapes attributes and text and works with Delete', async ({ page }) => {
  const editor = await openSuggestions(page, '&direct');
  await page.evaluate(() => {
    const a = window.harness.editors.a;
    a.execute('insertMention', { id: 'a" onclick="bad', label: '<img src=x>' });
  });
  const token = editor.locator('[data-mention-id]');
  await expect(token).toHaveText('@<img src=x>');
  await expect(token).not.toHaveAttribute('onclick');
  await expect(editor.locator('img')).toHaveCount(0);
  await token.evaluate(node => getSelection()!.collapse(node.parentNode!, 0));
  await page.keyboard.press('Delete');
  await expect(editor).toHaveText('');
  await undo(page);
  await expect(token).toHaveAttribute('data-mention-id', 'a" onclick="bad');
});

test('over-limit selection leaves the query, exact fit inserts one intact name', async ({ page }) => {
  const editor = await openSuggestions(page);
  await page.evaluate(() => window.harness.editors.a.setOptions({ maxLength: 3 }));
  await page.keyboard.insertText('👩‍💻 @');
  await page.getByRole('option').first().click();
  await expect(editor).toHaveText('👩‍💻 @');
  await page.evaluate(() => window.harness.editors.a.setOptions({ maxLength: 5 }));
  await page.keyboard.insertText('유');
  await page.getByRole('option').click();
  expect(await page.evaluate(() => window.harness.editors.a.getCharacterCount())).toBe(5);
  await expect(editor.locator('span')).toHaveText('@유주');
});

test('native copy and paste keep the mention as one item in both editors', async ({ page }) => {
  const editor = await openSuggestions(page);
  await page.evaluate(mention => {
    const { a, b } = window.harness.editors;
    b.setOptions({ extensions: a.extensions });
    a.setHTML('<p>a' + mention + 'b</p>');
    const p = a.el!.firstChild!;
    getSelection()!.setBaseAndExtent(p, 1, p, 2);
  }, mention);
  await page.keyboard.press('ControlOrMeta+c');
  await page.evaluate(() => getSelection()!.collapse(window.harness.editors.a.el!.firstChild!, 2));
  await page.keyboard.press('ControlOrMeta+v');
  await expect(editor.locator('[data-mention-id="42"]')).toHaveCount(2);
  await page.locator('.editor-b').focus();
  await page.keyboard.press('ControlOrMeta+v');
  await expect(page.locator('.editor-b [data-mention-id="42"]')).toHaveText('@유주');
});

test('read-only and code blocks disable suggestions and formatting preserves identity', async ({ page }) => {
  const editor = await openSuggestions(page);
  await page.evaluate(() => {
    const a = window.harness.editors.a;
    a.setHTML('<pre>code </pre>');
    getSelection()!.collapse(a.el!.firstChild!.firstChild!, 5);
  });
  await page.keyboard.insertText('@');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await page.evaluate(mention => {
    const a = window.harness.editors.a;
    a.setHTML('<p><strong>x' + mention + 'y</strong></p>');
    getSelection()!.selectAllChildren(a.el!);
    a.execute('clearFormatting');
    getSelection()!.selectAllChildren(a.el!);
    a.execute('toggleBold');
    a.setEditable(false);
    a.execute('insertMention', { id: '13', label: 'bad' });
  }, mention);
  await expect(editor.locator('[data-mention-id]')).toHaveText('@유주');
  expect(await getHTML(page)).toBe('<p><strong>x</strong>' + mention + '<strong>y</strong></p>');
});

test('native cut of a single mention removes one item and undo restores its ID', async ({ page }) => {
  await openSuggestions(page);
  await page.evaluate(mention => {
    const a = window.harness.editors.a;
    a.setHTML('<p>x' + mention + 'y</p>');
    const p = a.el!.firstChild!;
    getSelection()!.setBaseAndExtent(p, 1, p, 2);
  }, mention);
  await page.keyboard.press('ControlOrMeta+x');
  expect(await getHTML(page)).toBe('<p>xy</p>');
  await undo(page);
  expect(await getHTML(page)).toBe('<p>x' + mention + 'y</p>');
});

test('auto-link skips URLs inside a mention and still links the following text', async ({ page }) => {
  const editor = await openSuggestions(page);
  const name = mention.replace('@유주', '@유주 https://example.com');
  await paste(page, { html: name + ' https://example.org' });
  await expect(editor.locator('a')).toHaveText(['https://example.org']);
  expect(await getHTML(page)).toContain(name);
});

test('an API selection inside a mention cannot edit the text under its ID', async ({ page }) => {
  await openSuggestions(page, '&direct');
  await page.evaluate(mention => {
    const a = window.harness.editors.a;
    a.setHTML('<p>a' + mention + 'b</p>');
    const text = a.el!.querySelector('span')!.firstChild!;
    getSelection()!.setBaseAndExtent(text, 1, text, 2);
    a.replaceSelection('X');
    getSelection()!.collapse(text, 2);
    a.insertText('Y');
  }, mention);
  expect(await getHTML(page)).toBe('<p>a' + mention + 'b</p>');
});

test('commands edit text next to a mention when a drag ends on its boundary', async ({ page }) => {
  await openSuggestions(page);
  const results = await page.evaluate(mention => {
    const { editors: { a }, Image } = window.harness;
    a.setOptions({ extensions: [...a.extensions, Image] });
    const reset = () => {
      a.setHTML('<p>x' + mention + 'y</p>', { history: false });
      return a.el!.querySelector('span')!;
    };
    const sel = getSelection()!;
    let token = reset();
    sel.setBaseAndExtent(token.previousSibling!, 0, token, 0);
    a.execute('toggleBold');
    const bold = a.getHTML();
    token = reset();
    sel.setBaseAndExtent(token.nextSibling!, 1, token, 1);
    a.replaceSelection('z');
    const replaced = a.getHTML();
    a.history.undo();
    const restored = [a.getSelectedText(), sel.anchorNode === a.el!.firstChild!.lastChild];
    token = reset();
    sel.setBaseAndExtent(token.previousSibling!, 0, token, 0);
    a.execute('insertImage', { src: 'https://example.test/picture.png' });
    return [bold, replaced, restored, a.getHTML()];
  }, mention);
  expect(results).toEqual([
    '<p><strong>x</strong>' + mention + 'y</p>',
    '<p>x' + mention + 'z</p>',
    ['y', true],
    '<p><img src="https://example.test/picture.png" alt="">' + mention + 'y</p>',
  ]);
});

test('deleting a mention removes empty inline formatting without creating a line', async ({ page }) => {
  await openSuggestions(page);
  await page.evaluate(mention => {
    const a = window.harness.editors.a;
    a.setHTML('<p>x<strong>' + mention + '</strong>y</p>');
    getSelection()!.collapse(a.el!.querySelector('strong')!, 1);
  }, mention);
  await page.keyboard.press('Backspace');
  expect(await getHTML(page)).toBe('<p>xy</p>');
  await page.keyboard.insertText('!');
  expect(await getHTML(page)).toBe('<p>x!y</p>');
});

test('clipping a mention split by an HTML comment drops the ID', async ({ page }) => {
  await openSuggestions(page);
  await page.evaluate(() => window.harness.editors.a.setOptions({ maxLength: 2 }));
  await paste(page, { html: mention.replace('유주', '유<!-- -->주') });
  expect(await getHTML(page)).toBe('<p>@유</p>');
});

test('pasting and image commands cannot change the inside of a mention', async ({ page }) => {
  await openSuggestions(page);
  await page.evaluate(mention => {
    const { editors: { a }, Image } = window.harness;
    a.setOptions({ extensions: [...a.extensions, Image] });
    a.setHTML('<p>x' + mention + 'y</p>');
    const text = a.el!.querySelector('span')!.firstChild!;
    getSelection()!.setBaseAndExtent(text, 1, text, 2);
  }, mention);
  const original = '<p>x' + mention + 'y</p>';
  await paste(page, { text: 'Z' });
  expect(await getHTML(page)).toBe(original);
  await paste(page, { html: '<strong>Name</strong>' });
  expect(await getHTML(page)).toBe(original);
  await page.evaluate(() => {
    const a = window.harness.editors.a;
    a.execute('insertImage', { src: 'https://example.test/image.png' });
    a.execute('uploadImage', new File(['image'], 'example.png', { type: 'image/png' }));
  });
  expect(await getHTML(page)).toBe(original);
  await expect(page.locator('.editor-a img')).toHaveCount(0);
});

test('an image dropped on a mention lands after the whole name', async ({ page }) => {
  const editor = await openSuggestions(page);
  await page.evaluate(mention => {
    const { editors: { a }, Image } = window.harness;
    a.setOptions({ extensions: [...a.extensions, Image] });
    a.setHTML('<p>x' + mention + 'y</p>');
    const token = a.el!.querySelector('span')!;
    token.scrollIntoView({ block: 'center' });
    const rect = token.getBoundingClientRect();
    const data = new DataTransfer();
    data.items.add(new File(['PNG'], 'photo.png', { type: 'image/png' }));
    const event = new DragEvent('drop', {
      bubbles: true, cancelable: true, clientX: rect.x + rect.width / 2, clientY: rect.y + rect.height / 2,
    });
    Object.defineProperty(event, 'dataTransfer', { value: data });
    token.dispatchEvent(event);
  }, mention);
  await expect(editor.locator('[data-mention-id="42"] + img')).toHaveCount(1);
  expect(await getHTML(page)).toBe('<p>x' + mention + 'y</p>');
});

test('mention and custom span formatting coexist in either extension order', async ({ page }) => {
  await openSuggestions(page, '&direct');
  const original = '<p><span data-tone="red">warm</span>' + mention + ' next</p>';
  for (const first of [true, false]) {
    const marks = await page.evaluate(({ first, original }) => {
      const a = window.harness.editors.a;
      const tone = {
        name: 'tone',
        marks: [{
          tag: 'span', type: 'tone',
          attrs: { 'data-tone': (value: string | null) => value === 'red' ? value : null },
        }],
      };
      const mention = window.harness.extensions[0];
      a.setOptions({ extensions: first ? [mention, tone] : [tone, mention] });
      a.setHTML(original);
      return a.getJSON().content[0].content!.map(node => node.marks?.[0]?.type ?? '');
    }, { first, original });
    expect(marks).toEqual(['tone', 'mention', '']);
    expect(await getHTML(page)).toBe(original);
    await page.evaluate(() => {
      const a = window.harness.editors.a;
      const p = a.el!.firstElementChild!;
      getSelection()!.setBaseAndExtent(p.lastChild!, 1, p.lastChild!, 5);
      a.setMark('span', { 'data-tone': 'red' });
    });
    expect(await getHTML(page)).toBe(original.replace('next', '<span data-tone="red">next</span>'));
    await undo(page);
    expect(await getHTML(page)).toBe(original);
    await page.evaluate(() => getSelection()!.collapse(window.harness.editors.a.el!.firstChild!, 2));
    await page.keyboard.press('Backspace');
    expect(await getHTML(page)).toBe(original.replace(mention, ''));
    await undo(page);
    expect(await getHTML(page)).toBe(original);
    await page.evaluate(() => {
      const a = window.harness.editors.a;
      a.setHTML('<p>x</p>');
      getSelection()!.collapse(a.el!.firstChild!.firstChild!, 1);
    });
    const fragment = 'plain<span>text</span><span data-tone="red">warm</span>' + mention;
    await paste(page, { html: fragment });
    expect(await getHTML(page)).toBe('<p>x' + fragment + '</p>');
  }
});

test('a formatting alias does not change how a mention is written to Markdown', async ({ page }) => {
  await openSuggestions(page, '&direct&markdown');
  const result = await page.evaluate(mention => {
    const a = window.harness.editors.a as MarkdownEditorInstance;
    const code = { name: 'code', marks: [{ tag: 'code', type: 'code', aliases: ['span'] }] };
    a.setOptions({ extensions: [code, ...a.extensions] });
    a.setHTML('<p><span>code</span> ' + mention + '</p>');
    return a.getMarkdown();
  }, mention);
  expect(result).toBe('`code` @유주');
});

test('a block alias cannot split an inline mention or add line breaks to its count', async ({ page }) => {
  await openSuggestions(page, '&direct&markdown');
  const result = await page.evaluate(() => {
    const a = window.harness.editors.a as MarkdownEditorInstance;
    const note = { name: 'note', blocks: [{ tag: 'aside', type: 'note', aliases: ['span'] }] };
    a.setOptions({ extensions: [...a.extensions, note] });
    a.setHTML('<p>xy</p><span>note</span>');
    getSelection()!.collapse(a.el!.firstChild!.firstChild!, 1);
    a.execute('insertMention', { id: 42, label: '유주' });
    return [a.getHTML(), a.getText(), a.getCharacterCount(), a.getMarkdown()];
  });
  expect(result).toEqual(['<p>x' + mention + 'y</p><aside>note</aside>', 'x@유주y\nnote', 10, 'x@유주y\n\nnote']);
});

test('redo after removing Mention cannot apply a different span extension to the name', async ({ page }) => {
  await openSuggestions(page, '&direct');
  const results = await page.evaluate(() => {
    const a = window.harness.editors.a;
    const mentions = a.extensions;
    return [
      { name: 'note', blocks: [{ tag: 'aside', type: 'note', aliases: ['span'] }] },
      { name: 'tone', marks: [{ tag: 'span', type: 'tone' }] },
    ].map(extra => {
      a.setOptions({ extensions: [...mentions, extra] });
      a.setHTML('<p>xy</p>', { history: false });
      getSelection()!.collapse(a.el!.firstChild!.firstChild!, 1);
      a.execute('insertMention', { id: 42, label: '유주' });
      a.setOptions({ extensions: [extra] });
      a.history.undo();
      const undone = a.getHTML();
      a.history.redo();
      return [undone, a.getHTML(), a.getCharacterCount()];
    });
  });
  for (const value of results) expect(value).toEqual(['<p>xy</p>', '<p>x@유주y</p>', 5]);
});

test('a mention is independent of an ordinary span before and after disabling Mention', async ({ page }) => {
  const editor = await openSuggestions(page, '&direct');
  const flags = await page.evaluate(mention => {
    const a = window.harness.editors.a;
    const tone = { name: 'tone', marks: [{ tag: 'span', type: 'tone' }] };
    a.setOptions({ extensions: [tone, ...a.extensions] });
    a.setHTML('<p><span>red</span>' + mention + '!</p>', { history: false });
    const p = a.el!.firstChild!;
    const selection = getSelection()!;
    selection.selectAllChildren(p.firstChild!.firstChild!);
    const formatted = a.isMarkActive('span');
    selection.selectAllChildren(p.childNodes[1].firstChild!);
    const name = a.isMarkActive('span');
    a.setOptions({ extensions: [tone] });
    return [formatted, name, a.history.canUndo()];
  }, mention);
  expect(flags).toEqual([true, false, false]);
  await expect(editor.locator('[data-mention-id], [contenteditable=false]')).toHaveCount(0);
  expect(await getHTML(page)).toBe('<p><span>red</span>@유주!</p>');
  expect(await editor.innerHTML()).toBe(await getHTML(page));
  await page.evaluate(() => {
    const a = window.harness.editors.a;
    const text = a.el!.firstChild!.lastChild!;
    getSelection()!.collapse(text, '@유주'.length);
    a.insertText('y');
  });
  await expect(editor).toHaveText('red@유주y!');
  await undo(page);
  await expect(editor).toHaveText('red@유주!');
  await expect(editor.locator('[data-mention-id]')).toHaveCount(0);
});

test('removing Mention during composition waits for the IME to finish even when cancelled', async ({ page }) => {
  await openSuggestions(page, '&direct');
  const result = await page.evaluate(mention => {
    const a = window.harness.editors.a;
    const root = a.el!;
    a.setHTML('<p>' + mention + '!</p>', { history: false });
    getSelection()!.collapse(root.firstChild!.lastChild!, 1);
    root.dispatchEvent(new CompositionEvent('compositionstart'));
    a.setOptions({ extensions: [] });
    const during = root.innerHTML;
    root.dispatchEvent(new CompositionEvent('compositionend', { data: '' }));
    return [during, root.innerHTML, a.history.canUndo()];
  }, mention);
  expect(result).toEqual(['<p>' + mention + '!</p>', '<p>@유주!</p>', false]);
});

test('removing Mention keeps the caret after the released name', async ({ page }) => {
  await openSuggestions(page, '&direct');
  const result = await page.evaluate(() => {
    const a = window.harness.editors.a;
    a.setHTML('<p>xy</p>');
    getSelection()!.collapse(a.el!.firstChild!.firstChild!, 1);
    a.execute('insertMention', { id: 42, label: '유주' });
    a.setOptions({ extensions: [] });
    a.insertText('!');
    return a.getHTML();
  });
  expect(result).toBe('<p>x@유주!y</p>');
});
