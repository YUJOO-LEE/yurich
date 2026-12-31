import { test, expect, type Page } from '@playwright/test';
import type { MarkdownEditorInstance } from '../src';
import { getHTML as html, openHarness, paste } from './helpers';

const open = async (page: Page, mode = '') => {
  await openHarness(page, '/tests/harness/?suggestions' + mode);
  const editor = page.locator('.editor-a');
  await editor.focus();
  return editor;
};

const undo = (page: Page) => page.evaluate(() => window.harness.editors.a.history.undo());
const mention = '<span data-mention-id="42" contenteditable="false">@유주</span>';

test('select, backspace once, undo and type next to the restored mention', async ({ page }) => {
  const editor = await open(page);
  await page.keyboard.insertText('@유');
  const option = page.getByRole('option', { name: '유주', selected: true });
  await expect(option).toBeVisible();
  await expect(editor).toHaveAttribute('aria-activedescendant', (await option.getAttribute('id'))!);
  await page.keyboard.press('Enter');
  expect(await html(page)).toBe('<p>' + mention + '</p>');
  expect(await page.evaluate(() => window.harness.editors.a.getCharacterCount())).toBe(3);
  await page.keyboard.press('Backspace');
  await expect(editor).toHaveText('');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(editor).not.toHaveAttribute('aria-controls');
  await undo(page);
  expect(await html(page)).toBe('<p>' + mention + '</p>');
  await page.keyboard.insertText('님');
  expect(await html(page)).toBe('<p>' + mention + '님</p>');
});

test('arrow wrapping, Escape, pointer selection and undo preserve the query', async ({ page, isMobile }) => {
  const editor = await open(page);
  await page.keyboard.insertText('Hello @');
  await expect(page.getByRole('option')).toHaveCount(2);
  await page.keyboard.press('ArrowUp');
  await expect(page.getByRole('option', { selected: true })).toHaveText('John Smith');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(editor).toHaveText('Hello @');
  await page.keyboard.insertText('j');
  const item = page.getByRole('option', { name: 'John Smith' });
  if (isMobile) await item.tap();
  else await item.click();
  await expect(editor).toHaveText('Hello @John Smith');
  await undo(page);
  await expect(editor).toHaveText('Hello @j');
  await expect(page.getByRole('listbox')).toHaveCount(0);
});

test('slash commands use registered commands at line start and undo in one step', async ({ page }) => {
  const editor = await open(page);
  await page.keyboard.insertText('/');
  await expect(page.getByRole('option')).toHaveText(['Heading', 'Quote']);
  await page.keyboard.insertText('he');
  await page.keyboard.press('Enter');
  await expect(editor.locator('h2')).toHaveCount(1);
  await undo(page);
  expect(await html(page)).toBe('<p>/he</p>');
  await page.keyboard.insertText(' /');
  await expect(page.getByRole('listbox')).toHaveCount(0);
});

test('custom trigger replaces just the query, email is ignored', async ({ page }) => {
  const editor = await open(page);
  await page.keyboard.insertText('me@');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await page.keyboard.insertText(' [[G');
  await page.getByRole('option').click();
  await expect(editor).toHaveText('me@ Read the guide');
});

test('repeated mentions, JSON, hostile markup, plain spans and character limits', async ({ page }) => {
  await open(page);
  const doc = await page.evaluate(mention => {
    const a = window.harness.editors.a;
    a.setHTML('<p><span contenteditable="false">hello</span>' + mention.repeat(2) +
      '<span onclick="alert(1)" data-mention-id="oops">wrong</span></p>');
    return a.getJSON();
  }, mention);
  expect(await html(page)).toBe('<p>hello' + mention.repeat(2) + 'wrong</p>');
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
  expect(await html(page)).toBe('<p>👩‍💻@유</p>');
});

test('async queries are cancelled on change, stale results and rejected searches cannot commit', async ({ page }) => {
  const editor = await open(page, '&custom');
  await page.keyboard.insertText(':');
  await expect(page.getByRole('listbox')).toHaveText('Loading');
  await page.keyboard.insertText('a');
  expect(await page.evaluate(() => {
    const [first, second] = window.queries;
    second.resolve([{ label: 'new' }]);
    first.resolve([{ label: 'old' }]);
    return [first.signal.aborted, second.query];
  })).toEqual([true, 'a']);
  await expect(page.getByRole('option')).toHaveText('new');
  await page.keyboard.insertText('b');
  await page.evaluate(() => window.queries.at(-1)!.reject(new Error('offline')));
  await expect(page.getByRole('listbox')).toHaveText('Failed');
  await page.keyboard.insertText('c');
  await page.evaluate(() => window.harness.editors.a.setEditable(false));
  expect(await page.evaluate(() => window.queries.at(-1)!.signal.aborted)).toBe(true);
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(editor).toHaveText(':abc');
});

test('composition waits for commit and ignores the IME Enter', async ({ page }) => {
  const editor = await open(page);
  await page.keyboard.insertText('@');
  await expect(page.getByRole('listbox')).toBeVisible();
  await editor.evaluate(el => {
    el.dispatchEvent(new CompositionEvent('compositionstart'));
    const text = el.firstChild!.firstChild as Text;
    text.appendData('유');
    getSelection()!.collapse(text, text.length);
    el.dispatchEvent(new InputEvent('input', { isComposing: true, inputType: 'insertCompositionText', data: '유' }));
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true }));
  });
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await editor.evaluate(el => el.dispatchEvent(new CompositionEvent('compositionend', { data: '유' })));
  await expect(page.getByRole('option')).toHaveText('유주');
  await page.keyboard.press('Enter');
  expect(await html(page)).toBe('<p>' + mention + '</p>');
});

test('insertMention without a menu escapes attributes and text and works with Delete', async ({ page }) => {
  const editor = await open(page, '&direct');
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
  const editor = await open(page);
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

test('Backspace edits the live query and choosing a result keeps a suffix', async ({ page }) => {
  const editor = await open(page);
  await page.keyboard.insertText('Hello !');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.insertText('@jo');
  await expect(page.getByRole('option')).toHaveText('John Smith');
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Backspace');
  await expect(page.getByRole('option')).toHaveCount(2);
  await page.keyboard.press('Enter');
  await expect(editor).toHaveText('Hello @유주!');
  await page.keyboard.press('Backspace');
  await expect(editor).toHaveText('Hello !');
  await undo(page);
  await expect(editor).toHaveText('Hello @유주!');
});

test('native copy and paste keep the mention as one item in both editors', async ({ page }) => {
  const editor = await open(page);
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

test('loading another document and moving the caret invalidate a pending selection', async ({ page }) => {
  const editor = await open(page);
  await page.keyboard.insertText('x @');
  await expect(page.getByRole('listbox')).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await page.keyboard.insertText(':');
  await page.evaluate(() => {
    window.harness.editors.a.setHTML('<p>next</p>');
    window.queries[0].resolve([{ label: 'late' }]);
  });
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(editor).toHaveText('next');
});

test('read-only and code blocks disable suggestions and formatting preserves identity', async ({ page }) => {
  const editor = await open(page);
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
  expect(await html(page)).toBe('<p><strong>x</strong>' + mention + '<strong>y</strong></p>');
});

test('a mobile paragraph input selects a result without splitting the line', async ({ page }) => {
  const editor = await open(page);
  await page.keyboard.insertText('@');
  await expect(page.getByRole('option')).toHaveCount(2);
  const cancelled = await editor.evaluate(el => !el.dispatchEvent(
    new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType: 'insertParagraph' }),
  ));
  expect(cancelled).toBe(true);
  expect(await html(page)).toBe('<p>' + mention + '</p>');
});

test('detaching the field cancels search and remounting binds one listener', async ({ page }) => {
  const editor = await open(page, '&custom');
  await page.keyboard.insertText(':');
  await expect(page.getByRole('listbox')).toHaveText('Loading');
  await page.locator('#toggle').click();
  await expect(editor).toHaveCount(0);
  expect(await page.evaluate(() => window.queries[0].signal.aborted)).toBe(true);
  await page.locator('#toggle').click();
  await editor.focus();
  await editor.evaluate(el => getSelection()!.collapse(el.firstChild!.firstChild!, 1));
  await page.keyboard.insertText('a');
  await expect(page.getByRole('listbox')).toHaveText('Loading');
  expect(await page.evaluate(() => window.queries.map(q => q.query))).toEqual(['', 'a']);
});

test('native cut of a single mention removes one item and undo restores its ID', async ({ page }) => {
  await open(page);
  await page.evaluate(mention => {
    const a = window.harness.editors.a;
    a.setHTML('<p>x' + mention + 'y</p>');
    const p = a.el!.firstChild!;
    getSelection()!.setBaseAndExtent(p, 1, p, 2);
  }, mention);
  await page.keyboard.press('ControlOrMeta+x');
  expect(await html(page)).toBe('<p>xy</p>');
  await undo(page);
  expect(await html(page)).toBe('<p>x' + mention + 'y</p>');
});

test('auto-link skips URLs inside a mention and still links the following text', async ({ page }) => {
  const editor = await open(page);
  const name = mention.replace('@유주', '@유주 https://example.com');
  await paste(page, { html: name + ' https://example.org' });
  await expect(editor.locator('a')).toHaveText(['https://example.org']);
  expect(await html(page)).toContain(name);
});

test('a command removed while searching cannot consume its query', async ({ page }) => {
  const editor = await open(page);
  await page.keyboard.insertText('/h');
  await expect(page.getByRole('option')).toHaveText('Heading');
  await page.evaluate(() => {
    const a = window.harness.editors.a;
    a.setOptions({ extensions: a.extensions.filter(ext => !ext.commands?.setHeading) });
  });
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(editor).toHaveText('/h');
});

test('suggestions start on new lines inside nested blocks and after formatted breaks', async ({ page }) => {
  await open(page);
  for (const [body, query, label] of [
    ['<blockquote><p>previous</p><p><br></p></blockquote>', '@유', '유주'],
    ['<ul><li><p>previous</p><p><br></p></li></ul>', '/h', 'Heading'],
    ['<p>previous<strong><br></strong>next</p>', '/h', 'Heading'],
  ]) {
    await page.evaluate(body => {
      const a = window.harness.editors.a;
      a.setHTML(body);
      const p = a.el!.querySelector('p:last-child')!;
      getSelection()!.collapse(p, p.childNodes.length - 1);
    }, body);
    await page.keyboard.insertText(query);
    await expect(page.getByRole('option')).toHaveText(label);
    await page.keyboard.press('Escape');
  }
});

test('copied extensions retain the selected suggestion and exclude invalid mentions', async ({ page }) => {
  const editor = await open(page);
  const copyExtensions = () => page.evaluate(() => {
    const a = window.harness.editors.a;
    a.setOptions({ extensions: a.extensions.map(ext => ({ ...ext })) });
  });
  await copyExtensions();
  await page.keyboard.insertText('@');
  await expect(page.getByRole('option')).toHaveText(['유주', 'John Smith']);
  await page.keyboard.press('ArrowDown');
  await copyExtensions();
  await expect(page.getByRole('option', { selected: true })).toHaveText('John Smith');
  await page.keyboard.press('Enter');
  await expect(editor.locator('[data-mention-id="j"]')).toHaveText('@John Smith');
});

test('switching from a function to a list with the same trigger discards old responses', async ({ page }) => {
  const editor = await open(page, '&custom');
  await page.keyboard.insertText(':');
  await expect(page.getByRole('listbox')).toHaveText('Loading');
  await page.evaluate(() => {
    const a = window.harness.editors.a;
    a.setOptions({ extensions: [window.replacement] });
    window.queries[0].resolve([{ label: 'old' }]);
  });
  await expect(page.getByRole('listbox')).toHaveCount(0);
  expect(await page.evaluate(() => window.queries[0].signal.aborted)).toBe(true);
  await page.keyboard.insertText('a');
  await expect(page.getByRole('option')).toHaveText('apple');
  await page.keyboard.press('Enter');
  await expect(editor).toHaveText('apple');
});

test('an API selection inside a mention cannot edit the text under its ID', async ({ page }) => {
  await open(page, '&direct');
  await page.evaluate(mention => {
    const a = window.harness.editors.a;
    a.setHTML('<p>a' + mention + 'b</p>');
    const text = a.el!.querySelector('span')!.firstChild!;
    getSelection()!.setBaseAndExtent(text, 1, text, 2);
    a.replaceSelection('X');
    getSelection()!.collapse(text, 2);
    a.insertText('Y');
  }, mention);
  expect(await html(page)).toBe('<p>a' + mention + 'b</p>');
});

test('commands edit text next to a mention when a drag ends on its boundary', async ({ page }) => {
  await open(page);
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
  await open(page);
  await page.evaluate(mention => {
    const a = window.harness.editors.a;
    a.setHTML('<p>x<strong>' + mention + '</strong>y</p>');
    getSelection()!.collapse(a.el!.querySelector('strong')!, 1);
  }, mention);
  await page.keyboard.press('Backspace');
  expect(await html(page)).toBe('<p>xy</p>');
  await page.keyboard.insertText('!');
  expect(await html(page)).toBe('<p>x!y</p>');
});

test('clipping a mention split by an HTML comment drops the ID', async ({ page }) => {
  await open(page);
  await page.evaluate(() => window.harness.editors.a.setOptions({ maxLength: 2 }));
  await paste(page, { html: mention.replace('유주', '유<!-- -->주') });
  expect(await html(page)).toBe('<p>@유</p>');
});

test('pasting and image commands cannot change the inside of a mention', async ({ page }) => {
  await open(page);
  await page.evaluate(mention => {
    const { editors: { a }, Image } = window.harness;
    a.setOptions({ extensions: [...a.extensions, Image] });
    a.setHTML('<p>x' + mention + 'y</p>');
    const text = a.el!.querySelector('span')!.firstChild!;
    getSelection()!.setBaseAndExtent(text, 1, text, 2);
  }, mention);
  const original = '<p>x' + mention + 'y</p>';
  await paste(page, { text: 'Z' });
  expect(await html(page)).toBe(original);
  await paste(page, { html: '<strong>Name</strong>' });
  expect(await html(page)).toBe(original);
  await page.evaluate(() => {
    const a = window.harness.editors.a;
    a.execute('insertImage', { src: 'https://example.test/image.png' });
    a.execute('uploadImage', new File(['image'], 'example.png', { type: 'image/png' }));
  });
  expect(await html(page)).toBe(original);
  await expect(page.locator('.editor-a img')).toHaveCount(0);
});

test('Escape without results stays available to the host', async ({ page }) => {
  const editor = await open(page);
  await page.keyboard.insertText('@xyz');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  expect(await editor.evaluate(el => el.dispatchEvent(new KeyboardEvent('keydown', {
    key: 'Escape', bubbles: true, cancelable: true,
  })))).toBe(true);
});

test('keyboard navigation keeps the current item inside a scrolling list', async ({ page }) => {
  await open(page);
  await page.addStyleTag({ content: '[role=listbox]{max-height:44px;overflow:auto}[role=option]{display:block}' });
  await page.keyboard.insertText('@');
  const menu = page.getByRole('listbox');
  await page.keyboard.press('ArrowUp');
  await expect.poll(() => menu.evaluate(list => list.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press('ArrowDown');
  await expect.poll(() => menu.evaluate(list => list.scrollTop)).toBe(0);
});

test('an image dropped on a mention lands after the whole name', async ({ page }) => {
  const editor = await open(page);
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
  expect(await html(page)).toBe('<p>x' + mention + 'y</p>');
});

test('inline search survives React updates and the first space ends the query', async ({ page }) => {
  const editor = await open(page, '&custom&inlineSearch');
  const search = async (value: string) => {
    const previous = await page.evaluate(() => window.harness.commits);
    await page.keyboard.insertText(value);
    await page.waitForFunction(n => window.harness.commits > n, previous);
  };
  await search('@John');
  expect(await page.evaluate(() => window.queries.map(q => [q.query, q.signal.aborted]))).toEqual([['John', false]]);
  await page.evaluate(() => window.queries[0].resolve([{ label: 'John Smith' }]));
  await expect(page.getByRole('option')).toHaveText('John Smith');
  await page.keyboard.press('Enter');
  await expect(editor.locator('[data-mention-id="42"]')).toHaveText('@John Smith');
  await search(' @J');
  await search(' ');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  expect(await page.evaluate(() => window.queries[1].signal.aborted)).toBe(true);
  await page.evaluate(() => window.queries[1].resolve([{ label: 'late' }]));
  await search('foo');
  expect(await page.evaluate(() => window.queries.length)).toBe(2);
  await search(' :');
  await expect(page.getByRole('option')).toHaveText('Wave');
  await page.keyboard.press('Enter');
  expect((await editor.textContent())!.replaceAll('\u00a0', ' ')).toBe('@John Smith @J foo 👋');
});

test('local mentions match the first name and close on the first space', async ({ page }) => {
  const editor = await open(page);
  await page.keyboard.insertText('@John');
  await expect(page.getByRole('option')).toHaveText('John Smith');
  await page.keyboard.press('Enter');
  await expect(editor.locator('[data-mention-id="j"]')).toHaveText('@John Smith');
  await page.keyboard.insertText(' @John');
  await expect(page.getByRole('option')).toHaveText('John Smith');
  await page.keyboard.press('Space');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(editor).toHaveText('@John Smith @John');
});

test('remounting only the suggestion list cancels a request and keeps the draft', async ({ page }) => {
  const editor = await open(page, '&inlineSearch');
  await page.keyboard.insertText('Hello @John');
  await page.waitForFunction(() => window.queries.length === 1);
  await page.locator('#reset-list').evaluate(button => (button as HTMLButtonElement).click());
  await page.waitForFunction(() => window.queries[0].signal.aborted);
  await page.evaluate(() => window.queries[0].resolve([{ label: 'old' }]));
  await expect(editor).toBeFocused();
  await expect(editor).toHaveText('Hello @John');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await page.keyboard.insertText('n');
  await page.evaluate(() => window.queries[1].resolve([{ label: 'Johnny' }]));
  await expect(page.getByRole('option')).toHaveText('Johnny');
});

test('mention and custom span formatting coexist in either extension order', async ({ page }) => {
  await open(page, '&direct');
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
    expect(await html(page)).toBe(original);
    await page.evaluate(() => {
      const a = window.harness.editors.a;
      const p = a.el!.firstElementChild!;
      getSelection()!.setBaseAndExtent(p.lastChild!, 1, p.lastChild!, 5);
      a.setMark('span', { 'data-tone': 'red' });
    });
    expect(await html(page)).toBe(original.replace('next', '<span data-tone="red">next</span>'));
    await undo(page);
    expect(await html(page)).toBe(original);
    await page.evaluate(() => getSelection()!.collapse(window.harness.editors.a.el!.firstChild!, 2));
    await page.keyboard.press('Backspace');
    expect(await html(page)).toBe(original.replace(mention, ''));
    await undo(page);
    expect(await html(page)).toBe(original);
    await page.evaluate(() => {
      const a = window.harness.editors.a;
      a.setHTML('<p>x</p>');
      getSelection()!.collapse(a.el!.firstChild!.firstChild!, 1);
    });
    const fragment = 'plain<span>text</span><span data-tone="red">warm</span>' + mention;
    await paste(page, { html: fragment });
    expect(await html(page)).toBe('<p>x' + fragment + '</p>');
  }
});

test('a formatting alias does not change how a mention is written to Markdown', async ({ page }) => {
  await open(page, '&direct&markdown');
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
  await open(page, '&direct&markdown');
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
  await open(page, '&direct');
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
  const editor = await open(page, '&direct');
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
  expect(await html(page)).toBe('<p><span>red</span>@유주!</p>');
  expect(await editor.innerHTML()).toBe(await html(page));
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
  await open(page, '&direct');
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
  await open(page, '&direct');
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

test('refining a local search keeps a custom list mounted and the active result visible', async ({ page }) => {
  await open(page, '&custom');
  await page.addStyleTag({ content: '[role=listbox]{max-height:44px;overflow:auto}[role=option]{display:block}' });
  await page.keyboard.insertText('@');
  const menu = page.getByRole('listbox');
  await expect(menu.getByRole('option')).toHaveCount(2);
  const list = await menu.elementHandle();
  await menu.evaluate(node => { node.scrollTop = node.scrollHeight; });
  await page.keyboard.press('j');
  await expect(menu.getByRole('option')).toHaveText('John Smith');
  expect(await list.evaluate(el => el.isConnected)).toBe(true);
  await expect(menu.getByRole('option')).toBeInViewport({ ratio: 0.95 });
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-mention-id="j"]')).toHaveText('@John Smith');
});

test('the default list reuses matching rows and drops a narrowed list in one operation', async ({ page }) => {
  const editor = await open(page);
  await page.keyboard.insertText('@');
  const menu = page.getByRole('listbox');
  await expect(menu.getByRole('option')).toHaveCount(2);
  const original = await menu.elementHandle();
  await page.keyboard.press('j');
  await expect(menu.getByRole('option')).toHaveText('John Smith');
  expect(await original.evaluate(el => el.isConnected)).toBe(false);
  const remaining = await menu.getByRole('option').elementHandle();
  await page.keyboard.press('o');
  await expect(editor).toHaveText('@jo');
  expect(await remaining.evaluate(el => el.isConnected)).toBe(true);
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-mention-id="j"]')).toHaveText('@John Smith');
});

test('releasing a pointer after a search update cannot select the replacement name', async ({ page }) => {
  const editor = await open(page, '&custom');
  await page.keyboard.insertText('@');
  const first = page.getByRole('option').first();
  await expect(first).toHaveText('유주');
  const bounds = (await first.boundingBox())!;
  await page.mouse.move(bounds.x + 4, bounds.y + 4);
  await page.mouse.down();
  await page.keyboard.press('j');
  await expect(first).toHaveText('John Smith');
  await page.mouse.up();
  await expect(editor).toHaveText('@j');
  await first.click();
  await expect(editor.locator('[data-mention-id="j"]')).toHaveText('@John Smith');
});

test('an empty forward delete does not leave search open on cursor movement', async ({ page }) => {
  await open(page);
  await page.keyboard.insertText('@J');
  await expect(page.getByRole('option')).toHaveText('John Smith');
  await page.keyboard.press('Delete');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('listbox')).toHaveCount(0);
});
