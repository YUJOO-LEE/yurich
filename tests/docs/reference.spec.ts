import { readFile } from 'node:fs/promises';
import { expect } from '@playwright/test';
import { localeIds } from '../../demo/i18n/locales';
import { entries } from '../../scripts/entries';
import { test } from './fixtures';

test('the sitemap and search metadata use the canonical guide URLs', async ({ docsUrl, page, request }) => {
  const sitemap = await request.get(docsUrl + 'sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  expect(sitemap.headers()['content-type']).toMatch(/^application\/xml\b/);
  const locations = Array.from((await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1]);
  expect(locations).toContain('https://leeyujoo.com/yurich/');
  expect(locations).toContain('https://leeyujoo.com/yurich/ko/overview/');
  expect(locations).toContain('https://leeyujoo.com/yurich/ko/features/link/');
  expect(locations).toContain('https://leeyujoo.com/yurich/ko/features/image/');
  expect(locations).toContain('https://leeyujoo.com/yurich/features/link/');
  expect(new Set(locations).size).toBe(locations.length);
  expect(locations.every(url => url.startsWith('https://leeyujoo.com/yurich/') && url.endsWith('/'))).toBe(true);

  await page.goto(docsUrl + 'ko/features/link/');
  const canonical = 'https://leeyujoo.com/yurich/ko/features/link/';
  await expect(page).toHaveTitle('React 에디터에서 링크 추가하고 해제하기 · Yurich');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('링크');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonical);
  await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute('href', 'https://leeyujoo.com/yurich/features/link/');
  const icon = page.locator('link[rel="icon"]');
  await expect(icon).toHaveJSProperty('href', docsUrl + 'favicon.png');
  const favicon = await request.get(docsUrl + 'favicon.png');
  expect(favicon.ok()).toBe(true);
  expect(favicon.headers()['content-type']).toMatch(/^image\/png\b/);
  const breadcrumb = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(breadcrumb['@type']).toBe('BreadcrumbList');
  expect(breadcrumb.itemListElement.at(-1)).toMatchObject({ name: '링크', item: canonical });
});

test('the AI index leads to versioned Markdown with a link back to the HTML guide', async ({ docsUrl, page, request }) => {
  const manifest: { version: string } = JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8'));
  await page.goto(docsUrl + 'ko/features/link/');
  const publishedText = page.locator('link[rel="alternate"][type="text/markdown"]');
  const describedBy = page.locator('link[rel="describedby"]');
  await expect(publishedText).toHaveJSProperty('href', docsUrl + 'ko/features/link.md');
  await expect(describedBy).toHaveJSProperty('href', docsUrl + 'ko/llms.txt');

  const [index, guide, quickStart, aiGuide] = await Promise.all([
    request.get(docsUrl + 'ko/llms.txt'),
    request.get(docsUrl + 'ko/features/link.md'),
    request.get(docsUrl + 'quick-start.md'),
    request.get(docsUrl + 'ai.md'),
  ]);
  for (const response of [index, guide, quickStart]) {
    expect(response.ok()).toBe(true);
    expect(await response.text()).toContain('Package version: `' + manifest.version + '`');
  }
  expect(await index.text()).toContain('[링크](https://leeyujoo.com/yurich/ko/features/link.md):');
  expect(await index.text()).toContain('](https://leeyujoo.com/yurich/ai.md)');
  expect(aiGuide.ok()).toBe(true);
  expect(aiGuide.headers()['content-type']).toMatch(/^text\/markdown\b/);
  expect(await aiGuide.text()).toBe(await readFile(new URL('../../AI.md', import.meta.url), 'utf8'));
  expect(await guide.text()).toContain('(https://leeyujoo.com/yurich/ko/features/link/)');
  expect(await guide.text()).toContain("editor.execute('setLink', { href })");
  expect(await quickStart.text()).toMatch(/^# Headless rich text editor for React/);
  expect(await quickStart.text()).toContain('npm install yurich');
  expect(await quickStart.text()).toContain('](https://github.com/YUJOO-LEE/yurich/tree/master/examples/article-form)');
});

test('the overview connects the editing flow to the live demo and translated docs', async ({ docsUrl, page, request }) => {
  await page.goto(docsUrl + 'ko/');
  const highlights = page.locator('.home-highlights');
  const dependency = highlights.getByRole('link', { name: '런타임 의존성 0개' });
  await expect(dependency).toHaveAttribute('href', '/yurich/ko/overview/#highlights');
  await expect(dependency).toContainText('React 18 이상을 쓰는 앱에서 yurich만 추가하면 됩니다.');
  const headless = highlights.getByRole('link', { name: '헤드리스 에디터', exact: true });
  await expect(headless).toContainText('디자인 시스템');
  await expect(headless).toHaveAttribute('href', '/yurich/ko/api/react-components/');
  await expect(highlights.getByRole('link', { name: '브라우저의 기본 편집 기능' })).toContainText('ARIA');
  await expect(highlights.getByRole('link', { name: 'HTML로 저장하고 다시 편집' })).toContainText('setHTML()');
  const mobileMenu = page.locator('.docs-menu');
  const mobile = await mobileMenu.isVisible();
  const navigation = mobile ? mobileMenu : page.locator('.primary-nav');
  if (mobile) await mobileMenu.locator(':scope > summary').click();
  await navigation.getByRole('link', { name: '소개', exact: true }).click();
  await expect(page).toHaveURL(docsUrl + 'ko/overview/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Yurich 소개');
  await expect(page.locator('.overview-hero p')).toContainText('게시글이나 댓글 입력창');
  await expect(page.getByRole('heading', { name: '화면에 필요한 편집 기능 골라 붙이기', exact: true })).toBeVisible();
  await expect(page.locator('#highlights + p')).toContainText('npm install yurich');
  await expect(page.getByRole('heading', { name: '작성한 내용을 HTML로 저장하기', exact: true })).toBeVisible();
  await expect(page.getByRole('main').getByText('document.execCommand', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: '서식 있는 글 붙여넣기', exact: true })).toHaveAttribute('href', '/yurich/ko/features/clipboard/');

  const diagram = page.getByRole('figure', { name: '굵게 버튼을 누르면' });
  await expect(diagram.getByRole('listitem')).toHaveCount(3);
  await expect(diagram.locator('dd').last()).toHaveText('<p>안녕 <strong>Yurich</strong></p>');
  const hero = page.locator('.overview-hero');
  await expect(hero.getByRole('link', { name: '빠른 시작' })).toHaveAttribute('href', '/yurich/ko/#quick-start');
  await expect(hero.getByRole('link', { name: '라이브 데모' })).toHaveAttribute('href', '/yurich/ko/#live-demo');

  const index = await request.get(docsUrl + 'ko/llms.txt');
  expect(await index.text()).toContain('(https://leeyujoo.com/yurich/ko/overview.md)');
  const markdown = await request.get(docsUrl + 'ko/overview.md');
  expect(await markdown.text()).toContain('(https://leeyujoo.com/yurich/ko/overview/)');

  const languages = page.locator('.language-menu');
  await languages.locator('summary').click();
  await languages.getByRole('link', { name: 'English', exact: true }).click();
  await expect(page).toHaveURL(docsUrl + 'overview/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('About Yurich');
});

test('the API reference links to separate topics and publishes each topic in every locale', async ({ docsUrl, page, request }) => {
  await page.goto(docsUrl + 'ko/overview/');
  const reference = page.getByRole('main').getByRole('link', { name: 'API 레퍼런스', exact: true });
  await reference.click();
  await expect(page).toHaveURL(docsUrl + 'ko/api/');
  const article = page.getByRole('main');
  await expect(article.getByRole('heading', { level: 1 })).toHaveText('API 레퍼런스');
  await expect(article.locator('pre')).toHaveCount(0);
  const topics = [
    'editor-instance', 'selection', 'content', 'commands-and-state', 'history', 'events',
    'use-editor', 'react-components', 'extensions', 'image', 'suggestion', 'task-list', 'table', 'code-highlight', 'serializers',
  ];
  await expect(article.locator('.api-directory li')).toHaveCount(topics.length);
  expect(await article.locator('.api-directory li').evaluateAll(items => items.map(item => item.id))).toEqual(topics);
  await page.goto(docsUrl + 'ko/api/#editor-instance');
  await article.locator('#editor-instance').getByRole('link').click();
  await expect(page).toHaveURL(docsUrl + 'ko/api/editor-instance/');
  const signature = article.locator('#set-html + p').filter({ hasText: 'setHTML(html:' });
  await expect(signature).toContainText('history?: boolean');
  expect(await signature.evaluate(block => block.scrollWidth <= block.clientWidth)).toBe(true);
  await expect(article.getByRole('link', { name: 'HTML 제출과 복원', exact: true })).toHaveAttribute('href', '/yurich/ko/#save-and-restore-html');
  const canonical = 'https://leeyujoo.com/yurich/ko/api/editor-instance/';
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical);
  await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveJSProperty('href', docsUrl + 'ko/api/editor-instance.md');
  await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute('href', 'https://leeyujoo.com/yurich/api/editor-instance/');
  const sitemap = await (await request.get(docsUrl + 'sitemap.xml')).text();
  for (const locale of ['', 'ko/', 'hi/', 'zh-cn/', 'pt-br/', 'ja/', 'id/', 'de/', 'ru/', 'fr/']) {
    const [index, markdown] = await Promise.all([
      request.get(docsUrl + locale + 'llms.txt'),
      request.get(docsUrl + locale + 'api.md'),
    ]);
    const [indexText, markdownText] = await Promise.all([index.text(), markdown.text()]);
    expect(indexText).toContain('(https://leeyujoo.com/yurich/' + locale + 'api.md)');
    for (const topic of topics) {
      const url = 'https://leeyujoo.com/yurich/' + locale + 'api/' + topic;
      expect(markdownText).toContain('(' + url + '/)');
      expect(indexText).toContain('(' + url + '.md)');
      expect(sitemap).toContain('<loc>' + url + '/</loc>');
    }
    const [selection, commands, suggestion, image] = await Promise.all(
      ['selection', 'commands-and-state', 'suggestion', 'image'].map(async topic =>
        (await request.get(docsUrl + locale + 'api/' + topic + '.md')).text()),
    );
    expect(selection).toContain('## restoreSelection() {#restore-selection}');
    expect(selection).toContain('editor.restoreSelection(saved)');
    expect(selection).not.toContain('{{');
    expect(commands).toContain('useEditorState');
    expect(suggestion).toContain('getItemProps(index)');
    expect(suggestion).toContain('Mention.configure(');
    expect(suggestion).toContain('signal: AbortSignal');
    expect(image).toContain('await Image.uploadPending(editor)');
  }
});

test('public exports and editor members appear in every localized API reference', async ({ docsUrl, request }) => {
  const { default: ts } = await import('typescript');
  const manifest = JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8'));
  const publicEntries = Object.keys(manifest.exports).map(key => key === '.' ? 'index' : key.slice(2));
  expect(Object.keys(entries).sort()).toEqual(publicEntries.sort());
  const program = ts.createProgram(Object.values(entries), { jsx: ts.JsxEmit.ReactJSX, types: [], noLib: true });
  const checker = program.getTypeChecker();
  const names = new Set<string>();
  for (const entry of Object.values(entries)) {
    const file = program.getSourceFile(entry)!;
    for (const symbol of checker.getExportsOfModule(checker.getSymbolAtLocation(file)!)) {
      names.add(symbol.name);
      if (symbol.name === 'EditorInstance' || symbol.name === 'EditorHistory') {
        for (const field of checker.getDeclaredTypeOfSymbol(symbol).getProperties()) {
          if (!field.getJsDocTags(checker).some(tag => tag.name === 'internal')) names.add(field.name);
        }
      }
    }
  }
  for (const locale of localeIds) {
    const root = docsUrl + (locale === 'en' ? '' : locale + '/');
    const index = await (await request.get(root + 'api.md')).text();
    for (const name of Object.keys(manifest.exports)) {
      expect(index, locale).toContain(name.replace(/^\./, 'yurich'));
    }
    const topics = [...index.matchAll(/^- .*?\/api\/([a-z-]+)\/\)$/gm)];
    const pages = await Promise.all(topics.map(async ([, id]) => (await request.get(root + 'api/' + id + '.md')).text()));
    const reference = pages.join('\n').replace(/\x60\x60\x60[\s\S]*?\x60\x60\x60/g, '');
    const documented = new Set(reference.match(/\w+/g));
    expect([...names].filter(name => !documented.has(name)), locale).toEqual([]);
  }
});

test('API method links open the matching signature, return values and example', async ({ docsUrl, page }) => {
  await page.goto(docsUrl + 'ko/api/selection/');
  const main = page.getByRole('main');
  await expect(main.locator('#get-selection + p')).toContainText('EditorSelection | null');
  await expect(main.getByRole('columnheader', { name: '반환값' }).first()).toBeVisible();
  const typeName = main.getByRole('cell', { name: 'EditorSelection', exact: true }).locator('code');
  expect(await typeName.evaluate(code => code.getClientRects().length)).toBe(1);
  const toc = page.getByRole('navigation', { name: '이 페이지에서', exact: true });
  await toc.getByRole('link', { name: 'restoreSelection()' }).click();
  await expect(page).toHaveURL(docsUrl + 'ko/api/selection/#restore-selection');
  const languages = page.locator('.language-menu');
  await expect(languages.locator('a[lang="en"]')).toHaveJSProperty('hash', '#restore-selection');
  const method = main.locator('#restore-selection');
  await expect(method).toBeInViewport();
  await expect(main.locator('#restore-selection + p')).toContainText('boolean');
  await expect(main.getByRole('cell', { name: 'saved', exact: true })).toBeVisible();
  await expect(main.locator('pre').filter({ hasText: 'editor.restoreSelection(saved)' })).toBeInViewport();
  await page.reload();
  await expect(method).toBeInViewport();
  const top = (await method.boundingBox())!.y;
  expect(top).toBeGreaterThanOrEqual((await page.locator('.site-header').boundingBox())!.height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await languages.locator('summary').click();
  await languages.getByRole('link', { name: 'English', exact: true }).click();
  await expect(page).toHaveURL(docsUrl + 'api/selection/#restore-selection');
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Selection');
  await expect(method).toBeInViewport();
});

test('API deep links scroll to the next method and retain the previous reading position on back', async ({ docsUrl, page }) => {
  await page.goto(docsUrl + 'ko/api/selection/#focus');
  const main = page.getByRole('main');
  await expect(main.locator('#focus')).toBeInViewport();
  await main.getByRole('link', { name: 'replaceSelection', exact: true }).click();
  await expect(page).toHaveURL(docsUrl + 'ko/api/content/#replace-selection');
  await expect(main.locator('#replace-selection')).toBeInViewport({ ratio: 1 });

  await page.evaluate(() => window.scrollBy(0, 180));
  const position = await page.evaluate(() => window.scrollY);
  const languages = page.locator('.language-menu');
  await languages.locator('summary').click();
  await languages.getByRole('link', { name: 'English', exact: true }).click();
  await expect(page).toHaveURL(docsUrl + 'api/content/#replace-selection');
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Content');
  await expect(main.locator('#replace-selection')).toBeInViewport({ ratio: 1 });

  await page.goBack();
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('본문 편집');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(position, 0);
});

test('a link from an API method opens the requested guide section', async ({ docsUrl, page }) => {
  await page.goto(docsUrl + 'ko/api/editor-instance/#set-markdown');
  const main = page.getByRole('main');
  await main.getByRole('link', { name: 'HTML 제출과 복원', exact: true }).click();
  await expect(page).toHaveURL(docsUrl + 'ko/#save-and-restore-html');
  await expect(main.locator('#save-and-restore-html')).toBeInViewport({ ratio: 1 });
});

test('React hook options link to their event signatures and preserve the locale', async ({ docsUrl, page }) => {
  await page.goto(docsUrl + 'ko/api/use-editor/#use-editor-hook');
  const main = page.getByRole('main');
  await expect(main.locator('#use-editor-hook + p code')).toHaveText([
    'useEditor(options: EditorOptions): EditorInstance',
    'useEditor(options: MarkdownEditorOptions): MarkdownEditorInstance',
  ]);
  await expect(main.getByRole('row').filter({ hasText: 'historyLimit?' })).toContainText('100');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await main.getByRole('link', { name: 'onChangeJSON?' }).press('Enter');
  await expect(page).toHaveURL(docsUrl + 'ko/api/events/#on-change-json');
  await expect(main.locator('#on-change-json + p')).toBeInViewport();
  await expect(main.locator('#on-change-json + p')).toContainText('DocumentJSON');
});

test('the extension index leads to separate mark, block, and reference guides', async ({ docsUrl, page, request }) => {
  const root = docsUrl + 'ko/extensions/';
  await page.goto(root + '#create-a-mark-or-block');
  const article = page.getByRole('main');
  const originalAnchor = article.locator('#create-a-mark-or-block');
  await originalAnchor.getByRole('link', { name: '인라인 서식 만들기', exact: true }).click();
  await expect(page).toHaveURL(root + 'mark/');
  const editor = article.getByRole('textbox', { name: '편집기' });
  await expect(editor).toBeVisible();
  await editor.evaluate(element => {
    element.focus();
    const range = document.createRange();
    range.selectNodeContents(element.querySelector('p')!);
    const selection = window.getSelection()!;
    selection.removeAllRanges();
    selection.addRange(range);
  });
  await article.getByRole('button', { name: '강조 표시', exact: true }).click();
  await expect(article.locator('.rendered-document mark')).toBeVisible();

  const mobileMenu = page.locator('.docs-menu');
  const mobile = await mobileMenu.isVisible();
  if (mobile) await mobileMenu.locator(':scope > summary').click();
  const navigation = mobile ? mobileMenu : page.locator('.desktop-docs-nav');
  await page.route('**/ko/custom-block', async route => {
    await new Promise(resolve => setTimeout(resolve, 500));
    await route.continue();
  }, { times: 1 });
  await navigation.getByRole('link', { name: '커스텀 블록 만들기', exact: true }).click();
  await expect(page).toHaveURL(root + 'block/');
  const blockPreview = article.locator('#custom-block-preview');
  await blockPreview.getByRole('textbox', { name: '편집기' }).locator('p').first().click();
  const callout = blockPreview.getByRole('button', { name: '안내 블록', exact: true });
  await callout.click();
  await expect(callout).toHaveAttribute('aria-pressed', 'true');
  await expect(blockPreview.locator('.rendered-document aside')).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(root + 'mark/');
  await expect(article.getByRole('button', { name: '강조 표시', exact: true })).toBeVisible();

  await page.goto(root + '#extension-reference');
  await article.locator('#extension-reference').getByRole('link', { name: '확장 필드 레퍼런스', exact: true }).click();
  await expect(page).toHaveURL(root + 'reference/');
  await expect(article.getByRole('table')).toContainText('keyboardShortcuts');

  await page.goto(root + '#define-an-extension');
  await article.locator('#define-an-extension').getByRole('link', { name: '확장 객체 정의하기', exact: true }).click();
  await expect(page).toHaveURL(root + 'extension-object/');
  const citation = article.getByRole('textbox', { name: '편집기' });
  await citation.evaluate(element => {
    element.focus();
    const text = element.querySelector('p')!.firstChild!;
    const start = text.textContent!.indexOf('햄릿');
    window.getSelection()!.setBaseAndExtent(text, start, text, start + '햄릿'.length);
  });
  const cite = article.getByRole('button', { name: '작품명', exact: true });
  await cite.click();
  await expect(article.locator('.rendered-document cite')).toHaveAttribute('data-id', '42');
  await expect(article.locator('.rendered-document cite')).toHaveText('햄릿');
  await expect(cite).toHaveAttribute('aria-pressed', 'true');
  await cite.click();
  await expect(article.locator('.rendered-document cite')).toHaveCount(0);
  await expect(citation).toContainText('햄릿');
  await article.getByRole('link', { name: '확장 검증하기', exact: true }).click();
  await expect(page).toHaveURL(root + 'verify/');
  await expect(article.locator('ol')).toContainText('<mark>Yurich</mark>');
  await expect(article.getByRole('link', { name: '인라인 서식 예제', exact: true })).toHaveAttribute('href', '/yurich/ko/extensions/mark/');

  const llms = await request.get(docsUrl + 'ko/llms.txt');
  expect(await llms.text()).toContain('(https://leeyujoo.com/yurich/ko/extensions/block.md)');
});

test('feature guide links keep their language in the browser and published Markdown', async ({ docsUrl, page, request }) => {
  await page.goto(docsUrl + 'ko/features/ime/#behavior');
  const restore = page.getByRole('main').getByRole('link', { name: '저장한 초안을 불러올 때' });
  await expect(restore).toHaveAttribute('href', '/yurich/ko/#restore-a-draft');
  await expect(page.locator('.language-menu a[lang="en"]')).toHaveAttribute('href', '/yurich/features/ime/');
  for (const locale of ['ko', 'ja']) {
    const guide = await request.get(docsUrl + locale + '/features/code.md');
    expect(await guide.text()).toContain('](https://leeyujoo.com/yurich/' + locale + '/features/code-block/)');
  }
});
