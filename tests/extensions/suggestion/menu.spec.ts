import { test, expect, type Locator } from '@playwright/test';
import { getHTML, undo } from '../../harness/helpers';
import { mention, openSuggestions } from './fixtures';

test('arrow wrapping, Escape, pointer selection and undo preserve the query', async ({ page, isMobile }) => {
  const editor = await openSuggestions(page);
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
  const editor = await openSuggestions(page);
  await page.keyboard.insertText('/');
  await expect(page.getByRole('option')).toHaveText(['Heading', 'Quote']);
  await page.keyboard.insertText('he');
  await page.keyboard.press('Enter');
  await expect(editor.locator('h2')).toHaveCount(1);
  await undo(page);
  expect(await getHTML(page)).toBe('<p>/he</p>');
  await page.keyboard.insertText(' /');
  await expect(page.getByRole('listbox')).toHaveCount(0);
});

test('custom trigger replaces just the query, email is ignored', async ({ page }) => {
  const editor = await openSuggestions(page);
  await page.keyboard.insertText('me@');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await page.keyboard.insertText(' [[G');
  await page.getByRole('option').click();
  await expect(editor).toHaveText('me@ Read the guide');
});

test('composition waits for commit and ignores the IME Enter', async ({ page }) => {
  const editor = await openSuggestions(page);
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
  expect(await getHTML(page)).toBe('<p>' + mention + '</p>');
});

test('Backspace edits the live query and choosing a result keeps a suffix', async ({ page }) => {
  const editor = await openSuggestions(page);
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

async function mobileEnter(editor: Locator) {
  const cancelled = await editor.evaluate(el => !el.dispatchEvent(
    new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType: 'insertParagraph' }),
  ));
  expect(cancelled).toBe(true);
}

test('a mobile paragraph input selects a result without splitting the line', async ({ page }) => {
  const editor = await openSuggestions(page);
  await page.keyboard.insertText('@');
  await expect(page.getByRole('option')).toHaveCount(2);
  await mobileEnter(editor);
  expect(await getHTML(page)).toBe('<p>' + mention + '</p>');
});

test('a command removed while searching cannot consume its query', async ({ page }) => {
  const editor = await openSuggestions(page);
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
  await openSuggestions(page);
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

test('a task checkbox leaves room for mentions and slash commands at line start', async ({ page }) => {
  const editor = await openSuggestions(page, '&taskList');
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.setHTML('<ul><li data-checked="true"><br></li><li data-checked="false"><br></li></ul>');
    getSelection()!.collapse(a.el!.querySelector('li'), 1);
  });
  await page.keyboard.insertText('@유');
  await expect(page.getByRole('option')).toHaveText('유주');
  await mobileEnter(editor);
  await expect(editor.locator('li')).toHaveCount(2);
  await expect(editor.locator('li [data-mention-id="42"]')).toHaveText('@유주');
  await expect(editor.getByRole('checkbox').first()).toBeChecked();

  await editor.evaluate(el => getSelection()!.collapse(el.querySelector('li:last-child'), 1));
  await page.keyboard.insertText('/h');
  await expect(page.getByRole('option')).toHaveText('Heading');
  await page.keyboard.press('Enter');
  await page.keyboard.insertText('Title');
  await expect(editor.locator('h2')).toHaveText('Title');
});

test('copied extensions retain the selected suggestion and exclude invalid mentions', async ({ page }) => {
  const editor = await openSuggestions(page);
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

test('Escape without results stays available to the host', async ({ page }) => {
  const editor = await openSuggestions(page);
  await page.keyboard.insertText('@xyz');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  expect(await editor.evaluate(el => el.dispatchEvent(new KeyboardEvent('keydown', {
    key: 'Escape', bubbles: true, cancelable: true,
  })))).toBe(true);
});

test('keyboard navigation keeps the current item inside a scrolling list', async ({ page }) => {
  await openSuggestions(page);
  await page.addStyleTag({ content: '[role=listbox]{max-height:44px;overflow:auto}[role=option]{display:block}' });
  await page.keyboard.insertText('@');
  const menu = page.getByRole('listbox');
  await page.keyboard.press('ArrowUp');
  await expect.poll(() => menu.evaluate(list => list.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press('ArrowDown');
  await expect.poll(() => menu.evaluate(list => list.scrollTop)).toBe(0);
});

test('local mentions match the first name and close on the first space', async ({ page }) => {
  const editor = await openSuggestions(page);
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

test('refining a local search keeps a custom list mounted and the active result visible', async ({ page }) => {
  await openSuggestions(page, '&custom');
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
  const editor = await openSuggestions(page);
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
  const editor = await openSuggestions(page, '&custom');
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
  await openSuggestions(page);
  await page.keyboard.insertText('@J');
  await expect(page.getByRole('option')).toHaveText('John Smith');
  await page.keyboard.press('Delete');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('listbox')).toHaveCount(0);
});
