import { expect, test, type Page } from '@playwright/test';
import { caret, getHTML, openHarness, paste, undoKey } from './helpers';

const mention = '<span data-mention-id="42" contenteditable="false">@유주</span>';
const second = '<span data-mention-id="7" contenteditable="false">@June</span>';

async function open(page: Page, content: string) {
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
  await open(page, body);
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
  await open(page, 'x' + content + 'y');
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
  await open(page, '<strong>' + mention + '</strong>');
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
  await open(page, '<strong>' + mention + '님</strong>');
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
  await open(page, '');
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
  await open(page, '');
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

test('cut a mention with a local preview and paste it only in its original editor', async ({ page }) => {
  await open(page, 'x' + mention + 'y');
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
  await open(page, content);
  await caret(page, 'x');
  await page.keyboard.press('Delete');
  expect(await getHTML(page)).toBe('<p><strong>x</strong>y</p>');
  await undoKey(page);
  expect(await getHTML(page)).toBe('<p>' + content + '</p>');
});

test('read-only partial names copy as plain text, and pasting cannot rename a mention', async ({ page }) => {
  await open(page, 'x' + mention + 'y');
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
  await open(page, 'x' + mention + 'y');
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

  await page.evaluate(() => window.harness.editors.a.history.undo());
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
  await open(page, 'x' + mention + 'y');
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
