import { test, expect } from '@playwright/test';
import { openHarness, setContent, select, caret, execute, expectHTML, getHTML, html, paste, undoKey } from '../../harness/helpers';

test.beforeEach(({ page }) => openHarness(page));

test('Enter splits a paragraph and Backspace joins it back', async ({ page }) => {
  await setContent(page, '<p>abcd</p>');
  await caret(page, 'abcd', 2);
  await page.keyboard.press('Enter');
  await expectHTML(page, '<p>ab</p><p>cd</p>');
  await page.keyboard.press('Backspace');
  await expectHTML(page, '<p>abcd</p>');
});

for (const tag of ['blockquote', 'ul', 'ol']) {
  const lines = (...values: string[]) => tag === 'blockquote'
    ? values.map(value => `<blockquote>${value}</blockquote>`).join('')
    : `<${tag}>${values.map(value => `<li>${value}</li>`).join('')}</${tag}>`;

  test(`Backspace exits the empty second line of a ${tag} and keeps the caret there`, async ({ page }) => {
    await setContent(page, lines('first', '<br>'));
    const editor = page.locator('.editor-a');
    await editor.locator('br').evaluate(br => window.getSelection()!.collapse(br.parentNode, 0));
    await page.keyboard.press('Backspace');
    await expectHTML(page, lines('first') + '<p><br></p>');
    await page.keyboard.type('next');
    await expect(editor.locator('p')).toHaveText('next');
  });

  test(`Backspace at the start of a middle ${tag} line preserves its text and both neighbours`, async ({ page }) => {
    await setContent(page, lines('one', '<strong>two</strong>', 'three'));
    await caret(page, 'two', 'start');
    await page.keyboard.press('Backspace');
    await expectHTML(page, lines('one') + '<p><strong>two</strong></p>' + lines('three'));
    await page.keyboard.type('X');
    await expect(page.locator('.editor-a p')).toHaveText('Xtwo');
  });
}

for (const [tag, command] of [
  ['blockquote', 'toggleBlockquote'], ['ul', 'toggleUnorderedList'], ['ol', 'toggleOrderedList'],
]) {
  test(`Backspace and the toolbar unwrap the same pasted ${tag} paragraph`, async ({ page }) => {
    const first = '<p>one</p>';
    const empty = '<p><br></p>';
    const html = tag === 'blockquote'
      ? `<blockquote>${first}${empty}</blockquote>`
      : `<${tag}><li>${first}</li><li>\n  ${empty}\n</li></${tag}>`;
    const expected = tag === 'blockquote'
      ? `<blockquote>${first}</blockquote>${empty}`
      : `<${tag}><li>${first}</li></${tag}>${empty}`;
    await setContent(page, html);
    await page.locator('.editor-a br').evaluate(br => window.getSelection()!.collapse(br.parentNode, 1));
    await page.keyboard.press('Backspace');
    await expectHTML(page, expected);
    await undoKey(page);
    await expectHTML(page, html);
    await execute(page, command);
    await expectHTML(page, expected);
    await page.keyboard.type('next');
    await expect(page.locator('.editor-a > p')).toHaveText('next');
  });
}

for (const input of ['keyboard', 'toolbar']) {
  test(`${input} lifts the quote paragraph after an element caret boundary`, async ({ page }) => {
    await setContent(page, '<blockquote><p>one</p><p>two</p><p>three</p></blockquote>');
    await page.locator('.editor-a blockquote').evaluate(quote => window.getSelection()!.collapse(quote, 1));

    if (input === 'keyboard') await page.keyboard.press('Backspace');
    else await page.locator('[data-command="toggleBlockquote"]').click();

    await expectHTML(page, '<blockquote><p>one</p></blockquote><p>two</p><blockquote><p>three</p></blockquote>');
    await page.keyboard.type('X');
    await expect(page.locator('.editor-a > p')).toHaveText('Xtwo');
  });
}

test('Backspace lifts a pasted inline quote line after source indentation', async ({ page }) => {
  await setContent(page, '');
  await paste(page, { html: '<blockquote><p>one</p>\n  <strong>two</strong></blockquote>' });
  await caret(page, 'two', 'start');
  await page.keyboard.press('Backspace');
  await expect(page.locator('.editor-a blockquote')).toHaveText('one');
  await expect(page.locator('.editor-a > p > strong')).toHaveText('two');
});

test('lifting a quote paragraph preserves non-breaking space outside the selection', async ({ page }) => {
  await setContent(page, '<blockquote><p>one</p>&nbsp;<p>two</p></blockquote>');
  await caret(page, 'two', 'start');
  await execute(page, 'toggleBlockquote');
  await expectHTML(page, '<blockquote><p>one</p>&nbsp;</blockquote><p>two</p>');
});

test('lifting all pasted quote paragraphs removes indentation-only quote fragments', async ({ page }) => {
  await setContent(page, '<blockquote>\n  <p>one</p>\n  <p>two</p>\n</blockquote>');
  await select(page, 'one', 'two');
  await execute(page, 'toggleBlockquote');
  await expectHTML(page, '<p>one</p><p>two</p>');
});

test('the caret follows the last lifted quote line from the end of the quote container', async ({ page }) => {
  await setContent(page, '<blockquote><p>one</p><strong>two</strong></blockquote>');
  await page.locator('.editor-a blockquote').evaluate(quote => window.getSelection()!.collapse(quote, quote.childNodes.length));
  await execute(page, 'toggleBlockquote');
  await expectHTML(page, '<blockquote><p>one</p></blockquote><p><strong>two</strong></p>');
  await page.keyboard.type('X');
  await expect(page.locator('.editor-a > p')).toHaveText('twoX');
});

test('lifting a quote range preserves element boundaries and a backward selection', async ({ page }) => {
  await setContent(page, '<blockquote><p>before</p><p>one</p><p>two</p><p>after</p></blockquote>');
  await page.locator('.editor-a blockquote').evaluate(quote => window.getSelection()!.setBaseAndExtent(quote, 3, quote, 1));
  await execute(page, 'toggleBlockquote');
  await expectHTML(page, '<blockquote><p>before</p></blockquote><p>one</p><p>two</p><blockquote><p>after</p></blockquote>');
  const result = await page.locator('.editor-a').evaluate(root => {
    const [first, last] = root.querySelectorAll(':scope > p');
    const selection = window.getSelection()!;
    return {
      text: selection.toString().replace(/\s+/g, ' '),
      backward: last.contains(selection.anchorNode) && first.contains(selection.focusNode),
    };
  });
  expect(result).toEqual({ text: 'one two', backward: true });
});

test('quote and list buttons independently toggle their enclosing format', async ({ page }) => {
  for (const { content, command, expected } of [
    {
      content: '<ul><li><blockquote><p>item</p></blockquote></li></ul>',
      command: 'toggleUnorderedList',
      expected: '<blockquote><p>item</p></blockquote>',
    },
    {
      content: '<blockquote><ul><li>item</li></ul></blockquote>',
      command: 'toggleBlockquote',
      expected: '<ul><li>item</li></ul>',
    },
  ]) {
    await setContent(page, content);
    await caret(page, 'item');
    const button = page.locator(`[data-command="${command}"]`);
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await button.click();
    await expectHTML(page, expected);
  }
});

test('lifting many quote paragraphs preserves direction and moves each node a bounded number of times', async ({ page }) => {
  const size = 120;
  const lines = Array.from({ length: size }, (_, index) => `<p>line ${index}</p>`);
  const quote = (body: string) => `<blockquote style="text-align: center">${body}</blockquote>`;
  const content = quote(lines.join(''));
  await setContent(page, content);
  const result = await page.locator('.editor-a').evaluate(root => {
    const children = root.firstElementChild!.children;
    const anchor = children[99].firstChild as Text;
    const focus = children[20].firstChild as Text;
    const selection = window.getSelection()!;
    selection.setBaseAndExtent(anchor, anchor.length, focus, 0);
    const observer = new MutationObserver(() => {});
    observer.observe(root, { childList: true, subtree: true });
    window.harness.editors.a.execute('toggleBlockquote');
    const mutations = observer.takeRecords().length;
    observer.disconnect();
    return {
      mutations,
      selectionPreserved: selection.anchorNode === anchor && selection.anchorOffset === anchor.length &&
        selection.focusNode === focus && selection.focusOffset === 0,
    };
  });
  await expectHTML(page, quote(lines.slice(0, 20).join('')) +
    lines.slice(20, 100).join('').replaceAll('<p>', '<p style="text-align: center;">') +
    quote(lines.slice(100).join('')));
  expect(result.selectionPreserved).toBe(true);
  expect(result.mutations).toBeLessThanOrEqual(size * 4);
  await undoKey(page);
  await expectHTML(page, content);
});

test('Backspace within a quote deletes the preceding character or soft break', async ({ page }) => {
  await setContent(page, '<blockquote>a<br><strong>bc</strong></blockquote>');
  await caret(page, 'bc', 1);
  await page.keyboard.press('Backspace');
  await expectHTML(page, '<blockquote>a<br><strong>c</strong></blockquote>');
  await caret(page, 'c', 'start');
  await page.keyboard.press('Backspace');
  const quote = page.locator('.editor-a blockquote');
  await expect(quote).toHaveText('ac');
  await expect(quote.locator('br')).toHaveCount(0);
});

test('Backspace after pasting an empty quote paragraph lifts it and keeps its alignment', async ({ page }) => {
  await setContent(page, '');
  await paste(page, { html: '<blockquote style="text-align: center"><p>first</p><p><br></p></blockquote>' });
  await page.keyboard.press('Backspace');
  await expect.poll(() => getHTML(page)).toBe(
    '<blockquote style="text-align: center"><p>first</p></blockquote><p style="text-align: center"><br></p>',
  );
  await page.keyboard.type('next');
  await expect(page.locator('.editor-a > p')).toHaveText('next');
});

test('Backspace lifts a list item with paragraph children and keeps the sublist in order', async ({ page }) => {
  await setContent(page, '');
  await paste(page, { html: '<ol><li>one</li><li><p>two</p><ul><li>child</li></ul></li><li>three</li></ol>' });
  await caret(page, 'two', 'start');
  await page.keyboard.press('Backspace');
  await expectHTML(page, '<ol><li>one</li></ol><p>two</p><ul><li>child</li></ul><ol><li>three</li></ol>');
});

test('Backspace outdents a nested item by one level and preserves its following siblings', async ({ page }) => {
  await setContent(page, '<ul><li>one<ol><li>two</li><li>three</li></ol></li><li>four</li></ul>');
  await caret(page, 'two', 'start');
  await page.keyboard.press('Backspace');
  await expectHTML(page, '<ul><li>one</li><li>two<ol><li>three</li></ol></li><li>four</li></ul>');
});

test('lines typed into an empty editor are paragraphs', async ({ page }) => {
  await setContent(page, '');
  await page.keyboard.type('one');
  await page.keyboard.press('Enter');
  await page.keyboard.type('two');
  await expect.poll(() => html(page)).toMatch(/^<p>one<\/p><p>two(<br>)?<\/p>$/);
});

test('lines the browser wrote as <div> and <b> are rewritten to the schema tags', async ({ page }) => {
  await setContent(page, '<div>a</div><div><b>b</b><font color="red">c</font></div>');
  await expectHTML(page, '<p>a</p><p><strong>b</strong>c</p>');
});

test('the keyboard shortcut toggles the mark', async ({ page }) => {
  await setContent(page, '<p>hello world</p>');
  await select(page, 'world');
  const mod = await page.evaluate(() => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? 'Meta' : 'Control'));
  await page.keyboard.press(`${mod}+b`);
  await expectHTML(page, '<p>hello <strong>world</strong></p>');
});

test('shortcuts are ignored while an IME composition is in progress', async ({ page }) => {
  await setContent(page, '<p>hello world</p>');
  await select(page, 'world');
  await page.evaluate(() => {
    document.querySelector('.editor-a')!.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'b', ctrlKey: true, metaKey: true, isComposing: true, bubbles: true, cancelable: true,
    }));
  });
  await expectHTML(page, '<p>hello world</p>');
});

test('dropping content into the editor is refused', async ({ page }) => {
  const prevented = await page.evaluate(() => {
    const event = new DragEvent('drop', { bubbles: true, cancelable: true });
    document.querySelector('.editor-a')!.dispatchEvent(event);
    return event.defaultPrevented;
  });
  expect(prevented).toBe(true);
});
