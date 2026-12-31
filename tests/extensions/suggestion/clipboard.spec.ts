import { expect, test, type Page } from '@playwright/test';
import { caret, getHTML, openHarness, paste, undo, undoKey } from '../../harness/helpers';
import { mention } from './fixtures';

const second = '<span data-mention-id="7" contenteditable="false">@June</span>';

async function openEditors(page: Page, content: string) {
  await openHarness(page, '/tests/harness/?suggestions');
  await page.evaluate(content => {
    const { a, b } = window.harness.editors;
    a.setHTML('<p>' + content + '</p>', { history: false });
    b.setOptions({ extensions: a.extensions });
    b.setHTML('<p>z</p>');
    a.focus();
  }, content);
}

test('Shift+Arrow selects one mention between text nodes for native copy and cut', async ({ page }) => {
  const body = 'x' + mention + 'y';
  await openEditors(page, body);
  await caret(page, 'y', 'start');
  await page.keyboard.press('Shift+ArrowLeft');
  await page.keyboard.press('ControlOrMeta+c');
  await caret(page, 'z', 'end', 'b');
  await page.keyboard.press('ControlOrMeta+v');
  expect(await getHTML(page, 'b')).toBe('<p>z' + mention + '</p>');

  await caret(page, 'x');
  await page.keyboard.press('Shift+ArrowRight');
  await page.keyboard.press('ControlOrMeta+x');
  expect(await getHTML(page)).toBe('<p>xy</p>');
  await undoKey(page);
  expect(await getHTML(page)).toBe('<p>' + body + '</p>');
  await caret(page, 'y');
  await page.keyboard.press('ControlOrMeta+v');
  expect(await getHTML(page)).toBe('<p>' + body + mention + '</p>');
});

test('copy a read-only range containing consecutive mentions, formatting and text', async ({ page }) => {
  const content = mention + second + '<strong>님</strong>!';
  await openEditors(page, 'x' + content + 'y');
  await page.evaluate(() => {
    const a = window.harness.editors.a;
    a.setEditable(false);
    const p = a.el!.firstElementChild!;
    getSelection()!.setBaseAndExtent(p.firstChild!, 1, p.lastChild!, 1);
  });
  await page.keyboard.press('ControlOrMeta+c');
  await caret(page, 'z', 'end', 'b');
  await page.keyboard.press('ControlOrMeta+v');
  expect(await getHTML(page, 'b')).toBe('<p>z' + content + '</p>');
  expect(await getHTML(page)).toBe('<p>x' + content + 'y</p>');
});

test('copying just the text inside a read-only mention preserves the ID only for the full name', async ({ page }) => {
  await openEditors(page, '<strong>' + mention + '</strong>');
  const copies = await page.evaluate(() => {
    const a = window.harness.editors.a;
    a.setEditable(false);
    const text = a.el!.querySelector('span')!.firstChild!;
    return [3, 2].map(end => {
      getSelection()!.setBaseAndExtent(text, 0, text, end);
      const data = new DataTransfer();
      const event = new ClipboardEvent('copy', { bubbles: true, cancelable: true });
      Object.defineProperty(event, 'clipboardData', { value: data });
      a.el!.dispatchEvent(event);
      return [data.getData('text/html'), data.getData('text/plain')];
    });
  });
  expect(copies).toEqual([['<strong>' + mention + '</strong>', '@유주'], ['<strong>@유</strong>', '@유']]);
});

test('the clipboard keeps enclosing marks and only the public mention attributes', async ({ page }) => {
  await openEditors(page, '<strong>' + mention + '님</strong>');
  const data = await page.evaluate(() => {
    const root = window.harness.editors.a.el!;
    const strong = root.querySelector('strong')!;
    strong.querySelector('span')!.setAttribute('data-private', 'internal');
    getSelection()!.selectAllChildren(strong);
    const transfer = new DataTransfer();
    const event = new ClipboardEvent('copy', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'clipboardData', { value: transfer });
    root.dispatchEvent(event);
    return [transfer.getData('text/html'), transfer.getData('text/plain')];
  });
  expect(data).toEqual(['<strong>' + mention + '님</strong>', '@유주님']);
});

test('cutting an entire line with a mention keeps the caret on the emptied line', async ({ page }) => {
  await openEditors(page, '');
  await page.evaluate(mention => {
    const a = window.harness.editors.a;
    a.setHTML('<p>x' + mention + 'y</p><p>next</p>', { history: false });
    const line = a.el!.firstChild!;
    getSelection()!.setBaseAndExtent(line.firstChild!, 0, line.lastChild!, 1);
  }, mention);
  await page.keyboard.press('ControlOrMeta+x');
  expect(await getHTML(page)).toBe('<p><br></p><p>next</p>');
  await page.keyboard.insertText('한');
  expect(await getHTML(page)).toBe('<p>한</p><p>next</p>');
});

test('copying mentions across sibling blocks preserves the list or quotation', async ({ page }) => {
  await openEditors(page, '');
  for (const container of ['ul', 'ol', 'blockquote']) {
    const tag = container === 'blockquote' ? 'p' : 'li';
    const body = `<${container}><${tag}>x${mention}</${tag}><${tag}>${second}y</${tag}></${container}>`;
    await page.evaluate(body => {
      const { a, b } = window.harness.editors;
      a.setHTML(body);
      b.setHTML('<p>z</p>');
      a.focus();
      const parent = a.el!.firstChild!;
      getSelection()!.setBaseAndExtent(parent.firstChild!.firstChild!, 0, parent.lastChild!.lastChild!, 1);
    }, body);
    await page.keyboard.press('ControlOrMeta+c');
    await caret(page, 'z', 'end', 'b');
    await page.keyboard.press('ControlOrMeta+v');
    expect(await getHTML(page, 'b')).toContain(body);
  }
});

test('copy and cut keep table structure around mentions only when the selection spans cells', async ({ page }) => {
  await openEditors(page, '');
  await page.evaluate(() => {
    const { editors: { a, b }, Table } = window.harness;
    a.setOptions({ extensions: [...a.extensions, Table] });
    b.setOptions({ extensions: a.extensions });
  });
  const left = '<td><p>A' + mention + '</p></td>';
  const right = '<td><p>B</p></td>';
  for (const [rows, key] of [
    [`<tbody><tr>${left}${right}</tr></tbody>`, 'c'],
    [`<tbody><tr>${left}</tr><tr>${right}</tr></tbody>`, 'x'],
    [`<thead><tr>${left}</tr></thead><tbody><tr>${right}</tr></tbody>`, 'c'],
  ]) {
    const table = '<table>' + rows + '</table>';
    await page.evaluate(html => {
      const { a, b } = window.harness.editors;
      a.setHTML(html, { history: false });
      b.setHTML('<p><br></p>');
      a.focus();
      const lines = a.el!.querySelectorAll('td p');
      getSelection()!.setBaseAndExtent(lines[0], 0, lines[1], 1);
    }, table);
    await page.keyboard.press('ControlOrMeta+' + key);
    if (key === 'x') {
      expect(await page.locator('.editor-a td').allTextContents()).toEqual(['', '']);
      await undo(page);
      expect(await getHTML(page)).toBe(table);
    }
    await page.evaluate(() => {
      const b = window.harness.editors.b;
      b.focus();
      getSelection()!.collapse(b.el!.firstChild, 0);
    });
    await page.keyboard.press('ControlOrMeta+v');
    expect(await getHTML(page, 'b')).toBe(table);
  }
  await page.evaluate(() => {
    const { a, b } = window.harness.editors;
    b.setHTML('<p>z</p>');
    a.focus();
    getSelection()!.selectAllChildren(a.el!.querySelector('td p')!);
  });
  await page.keyboard.press('ControlOrMeta+c');
  await caret(page, 'z', 'end', 'b');
  await page.keyboard.press('ControlOrMeta+v');
  expect(await getHTML(page, 'b')).toBe('<p>zA' + mention + '</p>');
});

test('cut a mention with a local preview and paste it only in its original editor', async ({ page }) => {
  await openEditors(page, 'x' + mention + 'y');
  await page.evaluate(async () => {
    const { editors: { a, b }, Image } = window.harness;
    a.setOptions({ extensions: [...a.extensions, Image] });
    b.setOptions({ extensions: a.extensions });
    const blob = await new Promise<Blob>(resolve => document.createElement('canvas').toBlob(data => resolve(data!)));
    const p = a.el!.firstElementChild!;
    getSelection()!.collapse(p, 2);
    a.execute('uploadImage', new File([blob], 'preview.png', { type: blob.type }));
    getSelection()!.setBaseAndExtent(p, 1, p, 3);
  });
  await page.keyboard.press('ControlOrMeta+x');
  expect(await getHTML(page)).toBe('<p>xy</p>');
  await expect(page.locator('.editor-a img')).toHaveCount(0);
  await caret(page, 'z', 'end', 'b');
  await page.keyboard.press('ControlOrMeta+v');
  expect(await getHTML(page, 'b')).toBe('<p>z' + mention + '</p>');
  await expect(page.locator('.editor-b img')).toHaveCount(0);
  await caret(page, 'x');
  await page.keyboard.press('ControlOrMeta+v');
  expect(await getHTML(page)).toBe('<p>x' + mention + 'y</p>');
  await page.locator('.editor-a span + img').evaluate(el => (el as HTMLImageElement).decode());
});

test('Delete across a formatting boundary removes only the nested mention and undo restores it', async ({ page }) => {
  const content = '<strong>x</strong><em><strong>' + mention + '</strong></em>y';
  await openEditors(page, content);
  await caret(page, 'x');
  await page.keyboard.press('Delete');
  expect(await getHTML(page)).toBe('<p><strong>x</strong>y</p>');
  await undoKey(page);
  expect(await getHTML(page)).toBe('<p>' + content + '</p>');
});

test('read-only partial names copy as plain text, and pasting cannot rename a mention', async ({ page }) => {
  await openEditors(page, 'x' + mention + 'y');
  await page.evaluate(() => {
    const a = window.harness.editors.a;
    a.setEditable(false);
    const p = a.el!.firstElementChild!;
    getSelection()!.setBaseAndExtent(p.firstChild!, 0, p.querySelector('span')!.firstChild!, 2);
  });
  await page.keyboard.press('ControlOrMeta+c');
  await caret(page, 'z', 'end', 'b');
  await page.keyboard.press('ControlOrMeta+v');
  expect(await getHTML(page, 'b')).toBe('<p>zx@유</p>');
  await page.evaluate(() => {
    const a = window.harness.editors.a;
    a.setEditable(true);
    a.focus();
    const p = a.el!.firstElementChild!;
    getSelection()!.setBaseAndExtent(p.firstChild!, 0, p.querySelector('span')!.firstChild!, 2);
  });
  await page.keyboard.press('ControlOrMeta+v');
  // WebKit clips the native selection to the editable prefix before dispatching paste.
  expect(['<p>x' + mention + 'y</p>', '<p>x@유' + mention + 'y</p>']).toContain(await getHTML(page));
});

test('cut and paste next to a mention treat its edges as outside the name', async ({ page }) => {
  await openEditors(page, 'x' + mention + 'y');
  const selectPrefix = () => page.evaluate(() => {
    const a = window.harness.editors.a;
    a.focus();
    const p = a.el!.firstElementChild!;
    getSelection()!.setBaseAndExtent(p.firstChild!, 0, p.querySelector('span')!, 0);
  });
  await selectPrefix();
  await page.keyboard.press('ControlOrMeta+x');
  expect(await getHTML(page)).toBe('<p>' + mention + 'y</p>');
  await caret(page, 'z', 'end', 'b');
  await page.keyboard.press('ControlOrMeta+v');
  expect(await getHTML(page, 'b')).toBe('<p>zx</p>');

  await undo(page);
  await selectPrefix();
  await paste(page, { text: 'Z' });
  expect(await getHTML(page)).toBe('<p>Z' + mention + 'y</p>');
  await page.evaluate(() => {
    const token = window.harness.editors.a.el!.querySelector('span')!;
    getSelection()!.selectAllChildren(token);
  });
  await paste(page, { text: 'X' });
  expect(await getHTML(page)).toBe('<p>ZXy</p>');
});

test('reverse selection after a mention supports keyboard and mobile replacement', async ({ page }) => {
  await openEditors(page, 'x' + mention + 'y');
  for (const action of ['Backspace', 'Delete', 'k', 'insertText']) {
    await page.evaluate(() => {
      const p = window.harness.editors.a.el!.firstElementChild!;
      getSelection()!.setBaseAndExtent(p.lastChild!, 1, p.querySelector('span')!, 1);
    });
    if (action === 'insertText') await page.keyboard.insertText('k');
    else await page.keyboard.press(action);
    const suffix = action === 'k' || action === 'insertText' ? 'k' : '';
    expect(await getHTML(page), action).toBe('<p>x' + mention + suffix + '</p>');
    await undoKey(page);
    expect(await getHTML(page)).toBe('<p>x' + mention + 'y</p>');
  }
});
