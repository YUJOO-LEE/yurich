import { expect, test } from '@playwright/test';
import { caret, execute, freezeTypingClock, getHTML, loadDocument, openHarness, paste, redoKey, select, setContent, undoKey } from '../../harness/helpers';

test.beforeEach(({ page }) => openHarness(page));

const url = 'https://example.com/path';
const anchor = '<a href="' + url + '">' + url + '</a>';
test('space links the preceding URL, keeps punctuation out and undoes just the link', async ({ page }) => {
  await select(page, 'Hello World');
  await page.keyboard.type('(' + url + '). ');
  expect((await getHTML(page)).replace(/&nbsp;|\u00a0/g, ' ')).toBe('<p>(' + anchor + '). </p>');
  await undoKey(page);
  expect(await getHTML(page)).not.toContain('<a');
  await redoKey(page);
  await page.keyboard.type('next');
  expect((await getHTML(page)).replace(/&nbsp;|\u00a0/g, ' ')).toBe('<p>(' + anchor + '). next</p>');
});

test('Enter links the URL without moving the caret back', async ({ page }) => {
  await select(page, 'Hello World');
  await page.keyboard.type(url);
  await page.keyboard.press('Enter');
  await page.keyboard.type('next');
  expect(await getHTML(page)).toBe('<p>' + anchor + '</p><p>next</p>');
});

test('pasting a URL over a label links that label without consuming the length budget', async ({ page }) => {
  await loadDocument(page, '<p>label</p>', 5);
  await select(page, 'label');
  await paste(page, { text: url });
  expect(await getHTML(page)).toBe('<p><a href="' + url + '">label</a></p>');
  await undoKey(page);
  expect(await getHTML(page)).toBe('<p>label</p>');
});

test('paste links bare URLs and preserves code, explicit links and following typing', async ({ page }) => {
  await caret(page, 'World');
  await paste(page, { text: ' ' + url + ' and ' + url });
  await page.keyboard.type('!');
  expect(await getHTML(page)).toBe('<p>Hello World ' + anchor + ' and ' + anchor + '!</p>');
  await loadDocument(page, '<pre>X</pre>');
  await caret(page, 'X');
  await paste(page, { text: url });
  expect(await getHTML(page)).toBe('<pre>X' + url + '</pre>');
});

test('manual removal, opt-out, unsafe links and API insertion keep literal text', async ({ page }) => {
  await loadDocument(page, '<p>' + anchor + '</p>');
  await caret(page, url);
  await execute(page, 'removeLink');
  await page.keyboard.press('Space');
  expect(await getHTML(page)).not.toContain('<a');
  await page.evaluate(() => {
    const { a } = window.harness.editors;
    a.insertText('https://example.com');
    a.setOptions({ autoLink: false });
  });
  await page.keyboard.type(' ' + url + ' ');
  await paste(page, { text: url });
  expect(await getHTML(page)).not.toContain('<a');
  await page.evaluate(() => window.harness.editors.a.setOptions({ autoLink: true }));
  await paste(page, { text: ' javascript:alert(1) data:text/html,bad https://' });
  expect(await getHTML(page)).not.toContain('<a');
});

test('links in a rich paste respect existing links, code and balanced punctuation', async ({ page }) => {
  await select(page, 'Hello World');
  await paste(page, { html: '<p><code>' + url + '</code> ' + anchor + ' https://a.test/wiki_(A).</p>' });
  expect(await getHTML(page)).toBe('<p><code>' + url + '</code> ' + anchor +
    ' <a href="https://a.test/wiki_(A)">https://a.test/wiki_(A)</a>.</p>');
});

test('auto link and formatting are independent, including when Link is absent', async ({ page }) => {
  await page.evaluate(() => window.harness.editors.a.setOptions({ inputRules: false }));
  await select(page, 'Hello World');
  await page.keyboard.type('# ' + url + ' ok');
  expect((await getHTML(page)).replace('&nbsp;', ' ')).toBe('<p># ' + anchor + ' ok</p>');
  await select(page, 'second editor', 'second editor', 'b');
  await page.keyboard.type(url + ' ok');
  expect(await getHTML(page, 'b')).toBe('<p>' + url + ' ok</p>');
});

test('a rejected space or Enter cannot turn a partial URL into a link', async ({ page }) => {
  await loadDocument(page, '<p>' + url + '</p>', url.length);
  await caret(page, url);
  await page.keyboard.press('Space');
  expect(await getHTML(page)).toBe('<p>' + url + '</p>');
  await page.keyboard.press('Enter');
  expect(await getHTML(page)).toBe('<p>' + url + '</p>');
});

test('a clipped URL is not linked to a different destination', async ({ page }) => {
  await loadDocument(page, '<p>A</p>', 16);
  await caret(page, 'A');
  await paste(page, { text: url });
  expect(await getHTML(page)).toBe('<p>A' + url.slice(0, 15) + '</p>');
});

test('another URL can be linked after moving away from a manually removed link', async ({ page }) => {
  await loadDocument(page, '<p>' + anchor + '</p><p>https://other.test</p>');
  await caret(page, url);
  await execute(page, 'removeLink');
  await caret(page, 'https://other.test');
  await page.keyboard.press('Space');
  expect(await getHTML(page)).toContain('<a href="https://other.test">');
});

test('manual removal applies only at the unlinked address, even when text nodes merge', async ({ page }) => {
  for (const key of ['Space', 'Enter']) {
    await loadDocument(page, '<p>See ' + anchor + '</p>');
    await caret(page, url);
    await execute(page, 'removeLink');
    await page.keyboard.press(key);
    expect(await getHTML(page)).not.toContain('<a');
  }
  await loadDocument(page, '<p>' + anchor + ' https://other.test</p>');
  await caret(page, url);
  await execute(page, 'removeLink');
  await caret(page, 'https://other.test');
  await page.keyboard.press('Space');
  expect(await getHTML(page)).toContain('<a href="https://other.test">');
});

test('clearing a selected URL prevents immediate relinking but removing a missing link does nothing', async ({ page }) => {
  await loadDocument(page, '<p>See ' + anchor + '</p>');
  await select(page, url);
  await execute(page, 'clearFormatting');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  expect(await getHTML(page)).not.toContain('<a');
  await loadDocument(page, '<p>' + url + '</p>');
  await caret(page, url);
  await execute(page, 'removeLink');
  await page.keyboard.press('Space');
  expect(await getHTML(page)).toContain(anchor);
});

test('consecutive pastes stay outside a new link but editing inside an existing link stays inside', async ({ page }) => {
  await caret(page, 'World');
  await paste(page, { text: ' ' + url });
  await paste(page, { text: ' and https://two.test' });
  expect(await getHTML(page)).toBe('<p>Hello World ' + anchor + ' and <a href="https://two.test">https://two.test</a></p>');
  await loadDocument(page, '<p><a href="' + url + '">AB</a></p>');
  await caret(page, 'A');
  await paste(page, { text: 'C' });
  await page.keyboard.type('D');
  expect(await getHTML(page)).toBe('<p><a href="' + url + '">ACDB</a></p>');
});

test('pasting a punctuated address over a label uses the same URL boundary as typing', async ({ page }) => {
  await select(page, 'Hello World');
  await paste(page, { text: url + '.' });
  expect(await getHTML(page)).toBe('<p><a href="' + url + '">Hello World</a></p>');
});

test('undo and redo preserve explicit removal even when the caret was inside the address', async ({ page }) => {
  await loadDocument(page, '<p>See ' + anchor + '</p>');
  await caret(page, url, 5);
  await execute(page, 'removeLink');
  await undoKey(page);
  await redoKey(page);
  await caret(page, url);
  await page.keyboard.press('Space');
  expect(await getHTML(page)).not.toContain('<a');
});

test('two copies of an address are independent after unlink and undo', async ({ page }) => {
  await loadDocument(page, '<p>' + anchor + ' or ' + url + '</p>');
  await caret(page, url);
  await execute(page, 'removeLink');
  await page.keyboard.press('Space');
  await undoKey(page);
  await page.keyboard.press('Space');
  expect(await getHTML(page)).not.toContain('<a');
  await caret(page, 'or ' + url);
  await page.keyboard.press('Space');
  expect(await getHTML(page)).toContain(anchor);
});

test('removing several links suppresses automatic linking at each removed address', async ({ page }) => {
  for (const command of ['removeLink', 'clearFormatting']) {
    await loadDocument(page, '<p>' + anchor + ' or ' + anchor + '</p>');
    await select(page, url, { text: url, at: 'end', nth: 1 });
    await execute(page, command);
    await caret(page, url);
    await page.keyboard.press('Space');
    expect(await getHTML(page)).not.toContain('<a');
  }
});

const wikiURL = 'https://example.com/wiki_(A)';
const wikiLink = `<a href="${wikiURL}">${wikiURL}</a>`;

for (const key of ['Enter', 'Shift+Enter']) {
  test(`${key} links a URL before the rest of a formatted line and keeps the new caret`, async ({ page }) => {
    await setContent(page, `<p><strong>See ${wikiURL} tail</strong></p>`);
    await caret(page, wikiURL);
    await page.keyboard.press(key);
    expect(await getHTML(page)).toContain(`<strong>See ${wikiLink}`);
    await freezeTypingClock(page);
    await page.keyboard.type('next');
    expect((await page.evaluate(() => window.harness.editors.a.getText())).replaceAll('\u00a0', ' '))
      .toBe(`See ${wikiURL}\nnext tail`);
    await undoKey(page);
    expect(await getHTML(page)).toContain(wikiLink);
    await undoKey(page);
    expect(await getHTML(page)).not.toContain('<a');
  });
}

test('Enter in a task links the URL in a separate undo step and respects autoLink and maxLength', async ({ page }) => {
  await page.evaluate(() => {
    const { editors: { a }, extensions, TaskList } = window.harness;
    a.setOptions({ extensions: [...extensions, TaskList] });
  });
  const items = page.locator('.editor-a li');
  for (const label of [wikiURL, `<p>${wikiURL}</p>`]) {
    const source = `<ol><li data-checked="true">${label}</li></ol>`;
    for (const [autoLink, limit] of [[true, wikiURL.length + 1], [false, wikiURL.length + 1], [true, wikiURL.length]] as const) {
      await page.evaluate(({ source, autoLink, limit }) => {
        const a = window.harness.editors.a;
        a.setOptions({ autoLink, maxLength: limit });
        a.setHTML(source, { history: false });
      }, { source, autoLink, limit });
      await caret(page, wikiURL);
      const before = await getHTML(page);
      await page.keyboard.press('Enter');
      if (limit > wikiURL.length) {
        expect(await items.allTextContents()).toEqual([wikiURL, '']);
        if (autoLink) {
          expect(await getHTML(page)).toContain(wikiLink);
          await undoKey(page);
          expect(await items.allTextContents()).toEqual([wikiURL, '']);
        }
        expect(await getHTML(page)).not.toContain('<a');
        await undoKey(page);
      }
      expect(await getHTML(page)).toBe(before);
    }
  }
});

test('a balanced URL keeps its own parentheses inside sentence punctuation', async ({ page }) => {
  await select(page, 'Hello World');
  await page.keyboard.type(`(${wikiURL}). `);
  await paste(page, { text: `（${wikiURL}）。` });
  expect((await getHTML(page)).replace('&nbsp;', ' ')).toBe(`<p>(${wikiLink}). （${wikiLink}）。</p>`);
});

test('a URL pasted across an existing link or code uses normal text replacement', async ({ page }) => {
  for (const middle of [wikiLink, '<code>code</code>', '</p><pre>block</pre><p>']) {
    await setContent(page, `<p>first ${middle} last</p>`);
    await select(page, 'first', 'last');
    await paste(page, { text: 'https://other.test' });
    expect(await getHTML(page)).toBe('<p>https://other.test</p>');
  }
});

test('inline markup never turns a URL prefix into a different destination', async ({ page }) => {
  await select(page, 'Hello World');
  const split = 'https://exam<em>ple.com</em>/wiki';
  await paste(page, { html: `<p>${split}<br><strong>${wikiURL}</strong></p><p>${wikiURL}</p>` });
  expect(await getHTML(page)).toBe(`<p>${split}<br><strong>${wikiLink}</strong></p><p>${wikiLink}</p>`);
});

test('a rich paste links complete addresses but leaves the truncated one plain', async ({ page }) => {
  const prefix = 'https://exam';
  await page.evaluate(limit => window.harness.editors.a.setOptions({ maxLength: limit }), wikiURL.length + 1 + prefix.length);
  await select(page, 'Hello World');
  await paste(page, { html: `<p><em>${wikiURL} ${wikiURL}</em></p>` });
  expect(await getHTML(page)).toBe(`<p><em>${wikiLink} ${prefix}</em></p>`);
});
