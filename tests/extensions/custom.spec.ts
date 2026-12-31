import { test, expect } from '@playwright/test';
import type { EditorInstance } from '../../src';
import { openHarness, setContent, select, caret, execute, expectHTML, getHTML, getJSON, paste } from '../harness/helpers';

test.beforeEach(({ page }) => openHarness(page));

test('command dispatch only uses entries declared by extensions', async ({ page }) => {
  await setContent(page, '<p><strong>text</strong></p>');
  await caret(page, 'text');
  expect(await page.evaluate(() => window.harness.editors.a.isActive('toString'))).toBe(false);
  await expect(page.evaluate(() => window.harness.editors.a.execute('toString')))
    .rejects.toThrow('Command not found: toString');

  const active = await page.evaluate(() => {
    const editor = window.harness.editors.a;
    editor.setOptions({ extensions: [
      ...editor.extensions,
      { name: 'toString', isActive: () => false },
      {
        name: 'example-command',
        commands: { toString: (editor: EditorInstance) => editor.setHTML('<p>declared command</p>') },
        isActive: () => true,
      },
    ] });
    const active = editor.isActive('toString');
    editor.execute('toString');
    return active;
  });
  expect(active).toBe(true);
  await expectHTML(page, '<p>declared command</p>');
});

test('a block made with block() toggles and is kept in the output', async ({ page }) => {
  await setContent(page, '<p>note</p>');
  await caret(page, 'note');
  await execute(page, 'toggleCallout');
  await expectHTML(page, '<aside>note</aside>');
  expect(await getHTML(page)).toBe('<aside>note</aside>');
  expect((await getJSON(page)).content[0].type).toBe('callout');
  await execute(page, 'toggleCallout');
  await expectHTML(page, '<p>note</p>');
});

test('a mark keeps only the attributes its rules accept', async ({ page }) => {
  await setContent(page, '<p>hello world</p>');
  await select(page, 'world');
  await execute(page, 'setMention', 7);
  await expectHTML(page, '<p>hello <cite data-id="7">world</cite></p>');
  expect(await getHTML(page)).toBe('<p>hello <cite data-id="7">world</cite></p>');
  expect((await getJSON(page)).content[0].content?.[1].marks).toEqual([
    { type: 'mention', attrs: { 'data-id': '7' } },
  ]);

  await caret(page, 'hello ', 0);
  await paste(page, { html: '<cite data-id="x" onclick="steal()" class="c">bad</cite>' });
  expect(await getHTML(page)).toBe('<p><cite>bad</cite>hello <cite data-id="7">world</cite></p>');
});

test('setMark checks declared attributes before adding or updating a mark', async ({ page }) => {
  await setContent(page, '<p>hello world</p>');
  await select(page, 'world');
  await page.evaluate(() => {
    window.harness.editors.a.setMark('cite', { 'data-id': 'x', title: 'unlisted' });
  });
  await expectHTML(page, '<p>hello <cite>world</cite></p>');

  await execute(page, 'setMention', 7);
  await expectHTML(page, '<p>hello <cite data-id="7">world</cite></p>');
  await execute(page, 'setMention', 'x');
  await expectHTML(page, '<p>hello <cite>world</cite></p>');
});

test('custom URL attributes are checked on load, edit and export', async ({ page }) => {
  await page.evaluate(() => {
    const editor = window.harness.editors.a;
    editor.setOptions({ extensions: [...editor.extensions, {
      name: 'reference',
      marks: [{ tag: 'q', type: 'reference', aliases: ['span'], attrs: { cite: value => value?.trim() ?? null } }],
    }] });
    editor.setHTML('<p><span cite="ftp://example.test/">first</span> second</p>');
  });
  await expectHTML(page, '<p><q>first</q> second</p>');

  await select(page, 'second');
  await page.evaluate(() => {
    window.harness.editors.a.setMark('q', { cite: ' https://example.test/reference ' });
  });
  await expectHTML(page, '<p><q>first</q> <q cite="https://example.test/reference">second</q></p>');
  expect((await getJSON(page)).content[0].content?.[2].marks).toEqual([
    { type: 'reference', attrs: { cite: 'https://example.test/reference' } },
  ]);
  await page.evaluate(() => {
    window.harness.editors.a.setMark('q', { cite: 'ftp://example.test/' });
  });
  await expectHTML(page, '<p><q>first</q> <q>second</q></p>');

  const exported = await page.evaluate(() => {
    const { editors, toHTML, toJSON } = window.harness;
    const fragment = document.createElement('div');
    fragment.innerHTML = '<p><span cite="ftp://example.test/">reference</span></p>';
    return { html: toHTML(fragment, editors.a.extensions), json: toJSON(fragment, editors.a.extensions) };
  });
  expect(exported.html).toBe('<p><q>reference</q></p>');
  expect(exported.json.content[0].content?.[0].marks).toEqual([{ type: 'reference' }]);

  await setContent(page, '<p><span cite="ftp://example.test/">reference</span></p>');
  await expectHTML(page, '<p><q>reference</q></p>');
});

test('custom elements can be read as aliases but are never emitted as extension tags', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { editors, toHTML, toJSON } = window.harness;
    const extensions = [{
      name: 'note',
      blocks: [{ tag: 'aside', type: 'note', aliases: ['x-note'] }],
      marks: [{ tag: 'x-mark', type: 'highlight', aliases: ['span'] }],
    }];
    const source = document.createElement('div');
    source.innerHTML = '<x-note><span>Text</span></x-note>';
    editors.a.setOptions({ extensions });
    editors.a.setHTML(source.innerHTML);
    return {
      html: toHTML(source, extensions),
      json: toJSON(source, extensions),
      editorHTML: editors.a.getHTML(),
      editorJSON: editors.a.getJSON(),
    };
  });
  expect(result.html).toBe('<aside>Text</aside>');
  expect(result.json.content).toEqual([{ type: 'note', content: [{ type: 'text', text: 'Text' }] }]);
  expect(result.editorHTML).toBe(result.html);
  expect(result.editorJSON).toEqual(result.json);
});

test('an alias cannot enable a blocked mark or block tag', async ({ page }) => {
  await page.evaluate(() => {
    const editor = window.harness.editors.a;
    editor.setOptions({ extensions: [...editor.extensions, {
      name: 'media',
      marks: [{ tag: 'audio', type: 'audio', aliases: ['span'] }],
      blocks: [{ tag: 'video', type: 'video', aliases: ['section'] }],
    }] });
    editor.setHTML('<p><span>mark text</span></p><section>block text</section>');
  });
  await expectHTML(page, '<p>mark text</p><p>block text</p>');
  await select(page, 'mark text');
  await page.evaluate(() => {
    const editor = window.harness.editors.a;
    editor.setMark('audio');
    editor.setBlock('video');
  });
  await expectHTML(page, '<p>mark text</p><p>block text</p>');
});
