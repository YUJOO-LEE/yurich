import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test, type Locator } from '@playwright/test';
import { createServer, type ViteDevServer } from 'vite';
import { localeIds } from '../demo/locales';
import { pasteInto, settle } from './helpers';

let docs: ViteDevServer | undefined;
let docsUrl: string;
let cacheDir: string | undefined;

function luminance(color: string) {
  const [red, green, blue] = color.match(/[\d.]+/g)!.slice(0, 3).map(channel => {
    const value = Number(channel) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastRatio(first: string, second: string) {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

async function expectPressedToolbarContrast(button: Locator) {
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(async () => {
    const { surface, fill, label } = await button.evaluate(element => {
      const style = getComputedStyle(element);
      return {
        surface: getComputedStyle(element.closest('[role="group"]')!).backgroundColor,
        fill: style.backgroundColor,
        label: style.color,
      };
    });
    expect(contrastRatio(surface, fill)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(fill, label)).toBeGreaterThanOrEqual(4.5);
  }).toPass({ timeout: 3000 });
}

test.describe.configure({ mode: 'default' });

test.beforeAll(async () => {
  cacheDir = await mkdtemp(join(tmpdir(), 'yurich-docs-test-'));
  docs = await createServer({
    configFile: 'vite.config.demo.ts',
    cacheDir,
    server: { host: '127.0.0.1', watch: null, ws: false },
  });
  await docs.listen();
  const address = docs.httpServer?.address();
  if (typeof address !== 'object' || !address) throw new Error('Documentation server has no TCP address');
  docsUrl = `http://127.0.0.1:${address.port}/yurich/`;
});

test.afterAll(async () => {
  await docs?.close();
  if (cacheDir) await rm(cacheDir, { recursive: true, force: true });
});

test('the image walkthrough separates the steps and compares upload options in HTML and Markdown', async ({ page, request }) => {
  await page.goto(docsUrl + 'ko/features/image/');
  const steps = page.locator('#try-it + ol > li');
  expect(await steps.count()).toBeGreaterThan(1);
  await expect(steps.first()).toContainText('이미지 삽입');
  await expect(steps.filter({ hasText: '파일 선택' })).toContainText('미리보기');
  const rows = page.locator('#behavior + table tbody tr');
  const immediate = rows.filter({ hasText: '즉시 업로드' });
  await expect(immediate).toContainText('upload(files, signal)');
  await expect(immediate).toContainText('한 번');
  const manual = rows.filter({ hasText: '수동 업로드' });
  await expect(manual).toContainText('autoUpload: false');
  await expect(manual).toContainText('Image.uploadPending(editor)');
  await expect(manual).toContainText('upload(files, signal)');
  await expect(manual).toContainText('한 번');
  const markdown = await (await request.get(docsUrl + 'ko/features/image.md')).text();
  expect(markdown).toContain('autoUpload: false');
  expect(markdown.match(/upload\(files, signal\)/g)).toHaveLength(2);
  expect(markdown).toContain("onClick={() => editor.execute('pickImage')}");
  expect(markdown).not.toContain("document.createElement('input')");
  expect(markdown).toMatch(/\{#try-it\}\n\n1\. .*이미지 삽입.*\n2\. /);
  expect(markdown).toMatch(/\{#behavior\}\n\n\|.*\|\n\| --- \| --- \|/);
});

test('image scenarios fit beside the description with both sidebars and above it on phones', async ({ page }) => {
  await page.setViewportSize({ width: 1090, height: 900 });
  await page.goto(docsUrl + 'ko/features/image/');
  const rows = page.locator('#behavior + table tbody tr');
  for (const width of [1090, 375]) {
    await page.setViewportSize({ width, height: 900 });
    const layout = await rows.evaluateAll(items => items.map(item => {
      const [label, description] = item.querySelectorAll('td');
      const range = document.createRange();
      range.selectNodeContents(label);
      const cell = label.getBoundingClientRect();
      const value = description.getBoundingClientRect();
      return {
        lines: range.getClientRects().length,
        stacked: Math.round(value.top) >= Math.round(cell.bottom),
        fits: Math.round(value.right) <= document.documentElement.clientWidth,
      };
    }));
    expect(layout.length).toBeGreaterThan(1);
    for (const row of layout) expect(row).toEqual({ lines: 1, stacked: width === 375, fits: true });
  }
});

test('the image guide inserts, resizes and removes an inline logo in both panes', async ({ page }) => {
  await page.goto(docsUrl + 'ko/features/image/');
  const editor = page.getByRole('textbox');
  await editor.evaluate(root => {
    root.focus();
    const text = root.querySelector('p')!.firstChild!;
    getSelection()!.collapse(text, text.textContent!.indexOf('Yurich'));
  });
  await page.getByRole('button', { name: '이미지 삽입', exact: true }).click();
  const logo = editor.locator('img');
  const output = page.locator('[data-example-result] img');
  await expect(output).toHaveAttribute('width', '32');
  expect(await logo.evaluate(img => img.nextSibling?.textContent)).toBe('Yurich입니다.');
  await logo.click();
  await page.getByRole('button', { name: '48 px' }).click();
  await expect(output).toHaveAttribute('width', '48');
  await page.getByRole('button', { name: '삭제', exact: true }).click();
  await expect(output).toHaveCount(0);
  await expect(editor).toHaveText('에디터 이름은 Yurich입니다.');
});

test('chosen and dropped files stay local in the image guide', async ({ page }) => {
  await page.goto(docsUrl + 'ko/features/image/');
  const editor = page.getByRole('textbox');
  await editor.evaluate(root => {
    root.focus();
    getSelection()!.collapse(root.querySelector('p')!.firstChild, 2);
  });
  const requests: string[] = [];
  page.on('request', request => { if (request.method() === 'POST') requests.push(request.url()); });
  const picker = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: '파일 선택' }).click();
  await (await picker).setFiles('demo/public/favicon.png');
  const photo = editor.locator('img');
  await expect(photo).toHaveAttribute('src', /^blob:/);
  await photo.evaluate(node => (node as HTMLImageElement).decode());
  expect(await photo.evaluate(node => node.previousSibling?.textContent)).toBe('에디');
  await photo.click();
  await page.getByRole('button', { name: '48 px' }).click();
  await expect(photo).toHaveAttribute('width', '48');
  await expect(page.locator('[data-example-result] img')).toHaveCount(0);
  await page.getByRole('button', { name: '삭제', exact: true }).click();
  await expect(photo).toHaveCount(0);
  await editor.drop({ files: 'demo/public/favicon.png' });
  await expect(photo).toHaveAttribute('src', /^blob:/);
  await photo.evaluate(node => (node as HTMLImageElement).decode());
  await expect(page.locator('[data-example-result] img')).toHaveCount(0);
  expect(requests).toEqual([]);
});

test('the sitemap and search metadata use the canonical guide URLs', async ({ page, request }) => {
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

test('the AI index leads to versioned Markdown with a link back to the HTML guide', async ({ page, request }) => {
  const manifest: { version: string } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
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
  expect(await aiGuide.text()).toBe(await readFile(new URL('../AI.md', import.meta.url), 'utf8'));
  expect(await guide.text()).toContain('(https://leeyujoo.com/yurich/ko/features/link/)');
  expect(await guide.text()).toContain("editor.execute('setLink', { href })");
  expect(await quickStart.text()).toMatch(/^# Headless rich text editor for React/);
  expect(await quickStart.text()).toContain('npm install yurich');
  expect(await quickStart.text()).toContain('](https://github.com/YUJOO-LEE/yurich/tree/master/examples/article-form)');
});

test('the overview connects the editing flow to the live demo and translated docs', async ({ page, request }) => {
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

test('the API reference links to separate topics and publishes each topic in every locale', async ({ page, request }) => {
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

test('public exports and editor members appear in every localized API reference', async ({ request }) => {
  const { default: ts } = await import('typescript');
  const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  const entries = Object.keys(manifest.exports).map(key => 'src/' + (key === '.' ? 'index' : key.slice(2)) + '.ts');
  const program = ts.createProgram(entries, { jsx: ts.JsxEmit.ReactJSX, types: [], noLib: true });
  const checker = program.getTypeChecker();
  const names = new Set<string>();
  for (const entry of entries) {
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
    const topics = [...index.matchAll(/^- .*?\/api\/([a-z-]+)\/\)$/gm)];
    const pages = await Promise.all(topics.map(async ([, id]) => (await request.get(root + 'api/' + id + '.md')).text()));
    const reference = pages.join('\n').replace(/\x60\x60\x60[\s\S]*?\x60\x60\x60/g, '');
    const documented = new Set(reference.match(/\w+/g));
    expect([...names].filter(name => !documented.has(name)), locale).toEqual([]);
  }
});

test('API method links open the matching signature, return values and example', async ({ page }) => {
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

test('API deep links scroll to the next method and retain the previous reading position on back', async ({ page }) => {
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

test('a link from an API method opens the requested guide section', async ({ page }) => {
  await page.goto(docsUrl + 'ko/api/editor-instance/#set-markdown');
  const main = page.getByRole('main');
  await main.getByRole('link', { name: 'HTML 제출과 복원', exact: true }).click();
  await expect(page).toHaveURL(docsUrl + 'ko/#save-and-restore-html');
  await expect(main.locator('#save-and-restore-html')).toBeInViewport({ ratio: 1 });
});

test('React hook options link to their event signatures and preserve the locale', async ({ page }) => {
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

test('the extension index leads to separate mark, block, and reference guides', async ({ page, request }) => {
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

test('home sections align with the header and footer at the same viewport width', async ({ page }) => {
  await page.goto(docsUrl + 'ko/');
  await expect(page.locator('#live-demo').getByRole('textbox', { name: '편집기' })).toBeVisible();
  const bounds = await page.locator('.header-content, .home-hero-grid, .home-highlights, .home-quick-start, .home-body, .site-footer').evaluateAll(elements =>
    elements.map(element => {
      const { left, right } = element.getBoundingClientRect();
      return [left, right];
    }),
  );
  const [header, ...sections] = bounds;
  expect((await page.locator('.site-header').boundingBox())!.x).toBe(0);
  for (const [left, right] of sections) {
    expect(left).toBeCloseTo(header[0], 1);
    expect(right).toBeCloseTo(header[1], 1);
  }

  const intro = page.locator('.home-intro');
  const [introBox, editorBox] = await Promise.all([intro.boundingBox(), page.locator('#live-demo').boundingBox()]);
  if ((page.viewportSize()?.width ?? 0) >= 1024) {
    expect(editorBox!.x).toBeGreaterThan(introBox!.x + introBox!.width);
    expect(editorBox!.y).toBeLessThan(introBox!.y + introBox!.height);
  } else {
    expect(editorBox!.x).toBeCloseTo(introBox!.x, 1);
    expect(editorBox!.y).toBeGreaterThan(introBox!.y + introBox!.height);
  }
  const primary = intro.getByRole('link', { name: '빠른 시작', exact: true });
  const secondary = intro.getByRole('link', { name: '주요 특징', exact: true });
  await expect(primary).toHaveAttribute('href', '#quick-start');
  await expect(secondary).toHaveAttribute('href', '#highlights');
  await expect(primary).not.toHaveCSS('background-color', await secondary.evaluate(link => getComputedStyle(link).backgroundColor));
  await expect(page.locator('.header-brand a')).toHaveAttribute('aria-current', 'page');
  const mobileMenu = page.locator('.docs-menu');
  const mobile = await mobileMenu.isVisible();
  if (mobile) await mobileMenu.locator(':scope > summary').click();
  const navigation = mobile ? mobileMenu.getByRole('navigation') : page.locator('.primary-nav');
  const start = navigation.getByRole('link', { name: '시작하기', exact: true });
  const menuOrder = ['소개', '시작하기', '기능', '커스텀 확장', 'API 레퍼런스'];
  await expect(page.locator('.primary-nav > a')).toHaveText(menuOrder);
  const headings = '.docs-nav-group > a:first-child, .docs-nav-section-heading > a:first-child';
  await expect(page.locator('.desktop-docs-nav').locator(headings)).toHaveText(menuOrder);
  await expect(mobileMenu.locator(headings)).toHaveText(menuOrder);
  await expect(start).toHaveAttribute('href', '/yurich/ko/#quick-start');
  await start.click();
  await expect(page).toHaveURL(docsUrl + 'ko/#quick-start');
  await expect(page.getByRole('heading', { name: '빠른 시작', exact: true })).toBeInViewport();
  await expect(page.locator('.home-quick-start .snippet:has(.language-sh) .copy-button'))
    .toHaveCSS('background-color', 'rgb(48, 48, 48)');
  const shortcuts = page.locator('.home-quick-start-content > p > code');
  await expect(shortcuts).toHaveText(['Cmd+B', 'Ctrl+B']);
  const installBackground = await page.locator('.home-install').evaluate(element => getComputedStyle(element).backgroundColor);
  const quickStartResult = page.locator('.home-quick-start').getByRole('region', { name: '적용 결과', exact: true });
  await expect(quickStartResult).not.toHaveCSS('background-color', installBackground);
  const quickStart = page.locator('.home-quick-start');
  await quickStart.getByRole('tab', { name: '코드', exact: true }).click();
  await expect(quickStart.getByRole('tabpanel', { name: '코드', exact: true }).locator('pre'))
    .toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await quickStart.getByRole('tab', { name: '미리보기', exact: true }).click();
  const demoBottom = await page.locator('#live-demo').evaluate(element => element.getBoundingClientRect().bottom);
  const highlights = await page.locator('.home-highlights').boundingBox();
  const quickStartTop = await page.locator('#quick-start').evaluate(element => element.getBoundingClientRect().top);
  expect(highlights!.y).toBeGreaterThan(demoBottom);
  expect(quickStartTop).toBeGreaterThan(highlights!.y + highlights!.height);

  const htmlGuideBounds = await page.locator(
    '#save-and-restore-html + p, #article-preview .example-frame, #persistence-preview .example-frame, .home-body > ul',
  ).evaluateAll(elements => elements.map(element => {
    const { left, right } = element.getBoundingClientRect();
    return [left, right];
  }));
  expect(htmlGuideBounds).toHaveLength(4);
  const [guideIntro, ...examplesAndNotes] = htmlGuideBounds;
  for (const [left, right] of examplesAndNotes) {
    expect(left).toBeCloseTo(guideIntro[0], 1);
    expect(right).toBeCloseTo(guideIntro[1], 1);
  }
});

test('the live demo keeps related controls together on the toolbar surface', async ({ page }) => {
  await page.goto(docsUrl + 'ko/');
  const demo = page.locator('#live-demo');
  const toolbar = demo.getByRole('toolbar');
  const inline = toolbar.getByRole('group', { name: '인라인 서식' });
  const code = toolbar.getByRole('group', { name: '인라인 코드' });
  await expect(inline.getByRole('button', { name: '강조 표시' })).toBeVisible();
  await expect(inline.getByRole('button', { name: '링크', exact: true })).toBeVisible();
  await expect(code.getByRole('button')).toHaveCount(2);
  const groupLayouts = await toolbar.getByRole('group').evaluateAll(groups => groups.map(group => {
    const bounds = group.getBoundingClientRect();
    return [...group.querySelectorAll('button')].every(button => {
      const rect = button.getBoundingClientRect();
      return rect.left >= bounds.left && rect.right <= bounds.right && rect.top === bounds.top
        && getComputedStyle(button).boxShadow === 'none';
    });
  }));
  expect(groupLayouts).toEqual([true, true, true, true, true]);

  await demo.getByRole('textbox', { name: '편집기' }).evaluate(editor => {
    editor.focus();
    getSelection()!.collapse(editor.querySelector('h2')!, 0);
  });
  await expectPressedToolbarContrast(toolbar.getByRole('button', { name: '제목 2' }));

  const history = demo.getByRole('group', { name: '편집 이력' });
  const formats = demo.getByRole('group', { name: '출력 형식' });
  for (const group of [history, formats]) {
    await expect(group).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  }
  const output = formats.getByRole('button', { name: 'HTML', exact: true });
  await output.focus();
  await output.press('Enter');
  await expect(output).toHaveAttribute('aria-pressed', 'true');
  await expect(output).toHaveCSS('color', 'rgb(255, 255, 255)');
  await expect(output).toHaveCSS('box-shadow', 'none');
  await expect(demo.locator('pre[aria-label="HTML"]')).toContainText('<h2>내 툴바로 서식 바꿔 보기</h2>');
});

test('the live demo switches output without shifting the landing hero', async ({ page }) => {
  await page.goto(docsUrl + 'ko/');
  const demo = page.locator('#live-demo');
  await expect(demo.getByRole('textbox', { name: '편집기' })).toBeVisible();
  const layout = page.locator('.home-intro h1, #live-demo, .demo-actions, .home-highlights');
  const positions = () => layout.evaluateAll(elements => elements.map(element => {
    const { top, height } = element.getBoundingClientRect();
    return { top: top + window.scrollY, height };
  }));
  const initial = await positions();
  const output = demo.locator('pre.demo-output');
  for (const format of ['HTML', 'JSON']) {
    await demo.getByRole('button', { name: format, exact: true }).click();
    await expect(output).toHaveAttribute('aria-label', format);
    await expect(output).toContainText('내 툴바로 서식 바꿔 보기');
    expect(await positions()).toEqual(initial);
  }

  const scrolled = await output.evaluate(element => {
    element.scrollTop = element.scrollHeight;
    return element.scrollTop;
  });
  expect(scrolled).toBeGreaterThan(0);
  await demo.getByRole('button', { name: 'JSON', exact: true }).click();
  await expect(output).toHaveCount(0);
  expect(await positions()).toEqual(initial);
});

test('the live demo visibly distinguishes a blockquote from its original paragraph', async ({ page }) => {
  await page.goto(docsUrl + 'ko/#live-demo');
  const demo = page.locator('#live-demo');
  const editor = demo.getByRole('textbox', { name: '편집기' });
  const paragraph = editor.locator('p').first();
  const text = await paragraph.innerText();
  await paragraph.evaluate(element => {
    element.closest<HTMLElement>('[contenteditable]')!.focus();
    window.getSelection()!.collapse(element, 0);
  });

  const toggle = demo.getByRole('button', { name: '인용', exact: true });
  const quote = editor.locator('blockquote');
  await toggle.click();
  await expect(quote).toHaveText(text);
  await expect(quote).toHaveCSS('border-inline-start-style', 'solid');
  await expect(quote).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');

  await toggle.click();
  await expect(quote).toHaveCount(0);
  await expect(paragraph).toHaveText(text);
});

test('a direct link to the home highlights stays aligned after the live demo mounts', async ({ page }) => {
  await page.goto(docsUrl + 'ko/#highlights');
  await expect(page.locator('#live-demo').getByRole('textbox', { name: '편집기' })).toBeVisible();
  const heading = page.getByRole('heading', { name: '주요 특징', exact: true });
  await expect.poll(() => heading.evaluate(element => Math.abs(
    element.getBoundingClientRect().top - parseFloat(getComputedStyle(element).scrollMarginTop),
  ))).toBeLessThan(2);
});

test('editor fields share the same focus transition around their thin border', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const routes = [
    ['ko/', ['#live-demo', '.home-quick-start', '#article-preview', '#persistence-preview']],
    ['ko/features/bold/', ['.example-frame']],
    ['ko/extensions/mark/', ['.example-frame']],
  ] as const;
  for (const [route, examples] of routes) {
    await page.goto(docsUrl + route);
    for (const example of examples) {
      const editor = page.locator(example + ' [contenteditable="true"]');
      const field = example === '#live-demo' ? page.locator('.demo-container') : editor;
      await expect(editor).toBeVisible();
      await expect(field).toHaveCSS('transition-property', /box-shadow/);
      await expect(field).not.toHaveCSS('transition-duration', '0s');
      await editor.focus();
      await expect(field).toHaveCSS('box-shadow', /0px 0px 0px 4px/);
      await expect(field).not.toHaveCSS('box-shadow', /inset/);
      await expect(field).toHaveCSS('border-top-width', '1px');
      await editor.blur();
      await expect(field).toHaveCSS('box-shadow', 'none');
    }
  }

  await page.emulateMedia({ reducedMotion: 'reduce' });
  const editor = page.locator('.example-frame [contenteditable="true"]');
  await editor.focus();
  await expect(editor).toHaveCSS('transition-duration', '0s');
  await expect(editor).toHaveCSS('box-shadow', /0px 0px 0px 4px/);
});

test('editable text shares a yellow selection background across the demo and documentation', async ({ page }) => {
  const yellow = 'rgb(255, 218, 69)';
  const neutral = 'rgb(221, 221, 221)';
  const selectionBackground = (element: Element) => getComputedStyle(element, '::selection').backgroundColor;

  await page.goto(docsUrl + 'ko/');
  const fields = page.locator('main [contenteditable="true"]');
  await expect(fields).toHaveCount(4);
  for (const field of await fields.all()) {
    expect(await field.evaluate(selectionBackground)).toBe(yellow);
    expect(await field.locator('p').first().evaluate(selectionBackground)).toBe(yellow);
  }
  expect(await page.locator('#live-demo .demo-editor strong').first().evaluate(selectionBackground)).toBe(yellow);
  expect(await page.locator('.home-intro h1').evaluate(selectionBackground)).toBe(neutral);
  expect(await page.locator('.home-quick-start .snippet pre code').first().evaluate(selectionBackground)).toBe(neutral);

  for (const route of ['ko/features/bold/', 'ko/extensions/mark/']) {
    await page.goto(docsUrl + route);
    const field = page.locator('.example-frame [contenteditable="true"] p');
    expect(await field.evaluate(selectionBackground)).toBe(yellow);
  }
});

test('long content scrolls inside the live demo and the documentation examples', async ({ page }) => {
  const cases = [
    ['ko/', ['#live-demo', '.home-quick-start', '#article-preview', '#persistence-preview']],
    ['ko/features/bold/', ['.example-frame']],
    ['ko/extensions/mark/', ['.example-frame']],
  ] as const;
  for (const [route, examples] of cases) {
    await page.goto(docsUrl + route);
    for (const example of examples) {
      const editor = page.locator(example).locator('[contenteditable=true]');
      await expect(editor).toBeVisible();
      await editor.evaluate(el => {
        el.focus();
        const selection = window.getSelection()!;
        const range = document.createRange();
        range.selectNodeContents(el);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
      });
      for (let line = 0; line < 20; line += 1) await page.keyboard.press('Enter');
      await page.keyboard.insertText('End of the draft');
      await expect(editor).toContainText('End of the draft');
      const sizes = await editor.evaluate(el => {
        el.scrollTop = el.scrollHeight;
        return [el.clientHeight, el.scrollHeight, el.scrollTop];
      });
      expect(sizes[0], route + ' ' + example).toBeLessThan(sizes[1]);
      expect(sizes[2], route + ' ' + example).toBeGreaterThan(0);
    }
  }
});

async function expectCodeBlockSurface(editor: Locator, result: Locator) {
  const block = editor.locator('pre');
  const { fill, text, padding } = await block.evaluate(el => {
    const style = getComputedStyle(el);
    return { fill: style.backgroundColor, text: style.color, padding: parseFloat(style.paddingLeft) };
  });
  expect(fill).not.toBe('rgba(0, 0, 0, 0)');
  expect(contrastRatio(fill, await editor.evaluate(el => getComputedStyle(el).backgroundColor))).toBeGreaterThanOrEqual(3);
  expect(contrastRatio(fill, text)).toBeGreaterThanOrEqual(4.5);
  expect(padding).toBeGreaterThan(0);
  await expect(result.locator('pre')).toHaveCSS('background-color', fill);
}

test('checklist, table and syntax examples show the effects of their controls', async ({ page }) => {
  const editor = page.getByRole('textbox', { name: '편집기' });
  const result = page.getByRole('region', { name: '적용 결과' }).locator('.rendered-document');
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click();
  await page.goto(docsUrl + 'ko/features/task-list/');
  await editor.getByRole('checkbox').first().click();
  await expect(result.getByRole('checkbox').first()).toBeChecked();
  await expect(result.getByRole('checkbox').last()).not.toBeChecked();
  await result.getByRole('checkbox').first().press('Space');
  await expect(result.getByRole('checkbox').first()).toBeChecked();

  await page.goto(docsUrl + 'ko/features/table/');
  await editor.locator('td').first().click();
  const merge = page.getByRole('button', { name: '셀 병합' });
  const split = page.getByRole('button', { name: '셀 분할' });
  await expect(merge).toBeDisabled();
  await expect(split).toBeDisabled();
  await editor.evaluate(el => {
    const [left, right] = el.querySelectorAll('td p');
    getSelection()!.setBaseAndExtent(right, 1, left, 0);
  });
  await merge.click();
  await expect(merge).toBeDisabled();
  await expect(result.locator('td[colspan="2"] p')).toHaveText(['사과', '포도']);
  await split.click();
  await expect(result.locator('td')).toHaveCount(4);
  await expect(result.locator('td').first().locator('p')).toHaveText(['사과', '포도']);
  await click('행 추가');
  await click('열 추가');
  await expect(result.locator('td')).toHaveCount(9);
  await click('표 삭제');
  await expect(result.locator('table')).toHaveCount(0);
  await click('표 삽입');
  await expect(result.locator('td')).toHaveCount(4);

  await page.goto(docsUrl + 'ko/features/code-highlight/');
  await editor.locator('pre').click();
  await click('TypeScript');
  await expect(page.getByRole('button', { name: 'TypeScript', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(result.locator('pre')).toHaveAttribute('data-language', 'ts');
  await expect(result.locator('pre span')).toHaveCount(0);
  await expectCodeBlockSurface(editor, result);
  await click('코드 블록');
  await expect(result.locator('p')).toContainText('사과');
});

test('the code block preview uses a distinct background inside a bordered editor', async ({ page }) => {
  await page.goto(docsUrl + 'ko/features/code-block/');
  const editor = page.getByRole('textbox', { name: '편집기' });
  const result = page.getByRole('region', { name: '적용 결과' }).locator('.rendered-document');
  await expect(editor).toHaveCSS('border-top-style', 'solid');
  await editor.evaluate(el => {
    el.focus();
    getSelection()!.collapse(el.querySelector('p')!, 0);
  });
  await page.getByRole('button', { name: '코드 블록', exact: true }).click();
  const block = editor.locator('pre');
  await expect(block).toHaveText("editor.execute('toggleBold');");
  await expectCodeBlockSurface(editor, result);
});

test('the result reflects bold being applied and removed', async ({ page }) => {
  await page.goto(docsUrl + 'ko/features/bold/');
  const editor = page.getByRole('textbox', { name: '편집기' });
  const result = page.getByRole('region', { name: '적용 결과' });
  const bold = page.getByRole('button', { name: '굵게' });
  await expect(editor).toHaveText('오늘은 Yurich를 조금 강조해 봅시다.');
  await expect(result).toContainText('오늘은 Yurich를 조금 강조해 봅시다.');
  await expect(result.locator('strong')).toHaveCount(0);
  await expect(bold).toHaveAttribute('aria-pressed', 'false');
  const [control, editable] = await Promise.all([bold.boundingBox(), editor.boundingBox()]);
  expect(control!.x).toBeCloseTo(editable!.x, 1);
  expect(editable!.y - control!.y - control!.height).toBeGreaterThanOrEqual(8);
  if ((page.viewportSize()?.width ?? 0) > 608) {
    const rendered = await result.locator('.rendered-document').boundingBox();
    expect(editable!.y).toBeCloseTo(rendered!.y, 1);
  }

  await editor.evaluate(el => {
    const text = el.querySelector('p')!.firstChild!;
    const start = text.textContent!.indexOf('Yurich');
    el.focus();
    window.getSelection()!.setBaseAndExtent(text, start, text, start + 'Yurich'.length);
  });
  await bold.click();
  await expect(bold).toHaveAttribute('aria-pressed', 'true');
  await expect(editor.locator('strong')).toHaveText('Yurich');
  await expect(result.locator('strong')).toHaveText('Yurich');

  await bold.click();
  await expect(bold).toHaveAttribute('aria-pressed', 'false');
  await expect(editor.locator('strong')).toHaveCount(0);
  await expect(result.locator('strong')).toHaveCount(0);

  await editor.fill('Changed example text');
  await expect(result).toContainText('Changed example text');
});

test('a direct code link keeps the example tabs below the sticky header', async ({ page }) => {
  await page.goto(docsUrl + 'ko/features/link/#setup');
  const tabs = page.getByRole('tablist', { name: '실행 예제' });
  const code = tabs.getByRole('tab', { name: '코드' });
  await expect(code).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('heading', { name: '에디터에 추가하기' })).toBeInViewport();
  const header = (await page.locator('.site-header').boundingBox())!;
  await expect.poll(async () => (await tabs.boundingBox())!.y).toBeGreaterThanOrEqual(header.y + header.height);
});

test('navigation keeps one document shell and settles the incoming layout before it paints', async ({ page }) => {
  const root = docsUrl + 'ko/';
  const article = page.getByRole('main');
  const heading = article.getByRole('heading', { level: 1 });
  const menu = page.locator('.docs-menu');
  await page.goto(root + 'features/clipboard/');
  await expect(article.locator('[contenteditable=true]')).toBeVisible();
  await page.locator('.site-header').evaluate(element => element.setAttribute('data-original-header', ''));
  const mobile = await menu.isVisible();
  const navigation = mobile ? menu : page.locator('.primary-nav');

  async function openMenu() {
    if (!mobile) return;
    const before = await heading.boundingBox();
    await menu.locator(':scope > summary').click();
    expect((await heading.boundingBox())?.y).toBe(before?.y);
  }

  async function navigate(label: string, path: string) {
    await openMenu();
    await navigation.getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(root + path);
    await expect(page.locator('.site-header')).toHaveAttribute('data-original-header', '');
    if (mobile) await expect(menu).not.toHaveAttribute('open');
  }

  await navigate('커스텀 확장', 'extensions/');
  await expect(heading).toHaveText('커스텀 확장');
  await article.getByRole('link', { name: '인라인 서식 만들기', exact: true }).click();
  await expect(article.getByRole('button', { name: '강조 표시', exact: true })).toBeVisible();
  await navigate('소개', 'overview/');
  await expect(heading).toContainText('Yurich');

  await page.evaluate(() => {
    const outgoing = document.querySelector('main');
    const homepage = () => document.querySelector('.home-guide');
    const states = {
      outgoing: [] as number[],
      incoming: [] as { editor: boolean; quickStartY: number }[],
    };
    let frames = 0;
    const collect = () => {
      const home = homepage();
      if (home) {
        states.incoming.push({
          editor: !!home.querySelector('#live-demo [contenteditable=true]'),
          quickStartY: Math.round(home.querySelector('#quick-start')!.getBoundingClientRect().top),
        });
        frames += 1;
      } else if (outgoing) {
        states.outgoing.push(Math.round(outgoing.getBoundingClientRect().top));
      }
      if (frames < 8) requestAnimationFrame(collect);
    };
    requestAnimationFrame(collect);
    Object.assign(window, { navigationFrames: states });
  });

  await navigate('시작하기', '#quick-start');
  await expect(heading).toBeVisible();
  await expect(article.locator('#quick-start')).toBeInViewport();
  const frames = await page.waitForFunction(() => {
    const states = (window as Window & { navigationFrames?: {
      outgoing: number[];
      incoming: { editor: boolean; quickStartY: number }[];
    } }).navigationFrames;
    return states?.incoming.length === 8 ? states : undefined;
  }).then(handle => handle.jsonValue());
  if (!frames) throw new Error('Missing navigation frames');
  expect(new Set(frames.outgoing).size).toBe(1);
  expect(frames.incoming.every(frame => frame.editor)).toBe(true);
  expect(new Set(frames.incoming.map(frame => frame.quickStartY)).size).toBe(1);

  if (mobile) await page.evaluate(() => window.scrollTo(0, 0));
  const scrollBeforeLeaving = await page.evaluate(() => window.scrollY);
  await navigate('기능', 'features/');
  await expect(heading).toHaveText('기능');
  await page.goBack();
  await expect(page).toHaveURL(root + '#quick-start');
  await expect(article.locator('#live-demo [contenteditable=true]')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(scrollBeforeLeaving, 0);
});

test('sidebar navigation resets feature categories to the current branch', async ({ page }) => {
  const root = docsUrl + 'ko/';
  await page.goto(root + 'features/bold/');
  const menu = page.locator('.docs-menu');
  const mobile = await menu.isVisible();
  const navigation = mobile ? menu : page.locator('.desktop-docs-nav');
  const inlineFormats = navigation.getByRole('button', { name: '인라인 서식', exact: true, includeHidden: true });
  const blockFormats = navigation.getByRole('button', { name: '블록과 목록', exact: true, includeHidden: true });
  const otherNavigation = mobile ? page.locator('.desktop-docs-nav') : menu;
  if (mobile) await menu.locator(':scope > summary').click();
  await expect(inlineFormats).toHaveAttribute('aria-expanded', 'true');
  await inlineFormats.click();
  await expect(inlineFormats).toHaveAttribute('aria-expanded', 'false');
  await expect(otherNavigation.getByRole('button', { name: '인라인 서식', exact: true, includeHidden: true }))
    .toHaveAttribute('aria-expanded', 'false');
  await blockFormats.press('Enter');
  await expect(blockFormats).toHaveAttribute('aria-expanded', 'true');

  await navigation.getByRole('link', { name: '커스텀 확장', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('커스텀 확장');
  await expect(inlineFormats).toHaveAttribute('aria-expanded', 'false');
  await expect(blockFormats).toHaveAttribute('aria-expanded', 'false');

  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('굵게');
  if (mobile) await menu.locator(':scope > summary').click();
  await expect(inlineFormats).toHaveAttribute('aria-expanded', 'true');
  await expect(blockFormats).toHaveAttribute('aria-expanded', 'false');
  await expect(navigation.getByRole('link', { name: '굵게', exact: true })).toHaveAttribute('aria-current', 'page');
});

test('each page opens its own sidebar section and closes unrelated sections', async ({ page }) => {
  const root = docsUrl + 'ko/';
  await page.goto(root + 'features/bold/');
  const heading = page.getByRole('main').getByRole('heading', { level: 1 });
  const menu = page.locator('.docs-menu');
  const mobile = await menu.isVisible();
  const navigation = mobile ? menu : page.locator('.desktop-docs-nav');
  async function openMenu() {
    if (mobile && await menu.getAttribute('open') === null) await menu.locator(':scope > summary').click();
  }
  await openMenu();
  const features = navigation.getByRole('button', { name: '기능', exact: true });
  const extensions = navigation.getByRole('button', { name: '커스텀 확장', exact: true });
  const api = navigation.getByRole('button', { name: 'API 레퍼런스', exact: true });
  await expect(features).toHaveAttribute('aria-expanded', 'true');
  await expect(extensions).toHaveAttribute('aria-expanded', 'false');
  await expect(api).toHaveAttribute('aria-expanded', 'false');
  await features.click();
  await extensions.press('Enter');
  await api.click();
  await expect(features).toHaveAttribute('aria-expanded', 'false');
  await expect(navigation.getByRole('link', { name: '굵게', exact: true })).toHaveCount(0);
  await expect(extensions).toHaveAttribute('aria-expanded', 'true');
  await expect(api).toHaveAttribute('aria-expanded', 'true');

  await navigation.getByRole('link', { name: '커스텀 확장', exact: true }).click();
  await expect(page).toHaveURL(root + 'extensions/');
  await expect(heading).toHaveText('커스텀 확장');
  await openMenu();
  await expect(features).toHaveAttribute('aria-expanded', 'false');
  await expect(extensions).toHaveAttribute('aria-expanded', 'true');
  await expect(api).toHaveAttribute('aria-expanded', 'false');
  await api.click();
  await navigation.locator('a[href$="/api/editor-instance/"]').click();
  await expect(page).toHaveURL(root + 'api/editor-instance/');
  await expect(heading).toHaveText('에디터');
  await openMenu();
  await expect(extensions).toHaveAttribute('aria-expanded', 'false');
  await expect(api).toHaveAttribute('aria-expanded', 'true');
  await expect(navigation.locator('a[href$="/api/editor-instance/"]')).toHaveAttribute('aria-current', 'page');

  await page.goBack();
  await expect(page).toHaveURL(root + 'extensions/');
  await expect(heading).toHaveText('커스텀 확장');
  await openMenu();
  await expect(extensions).toHaveAttribute('aria-expanded', 'true');
  await expect(api).toHaveAttribute('aria-expanded', 'false');
  await extensions.click();
  await expect(extensions).toHaveAttribute('aria-expanded', 'false');
  await page.reload();
  await openMenu();
  await expect(features).toHaveAttribute('aria-expanded', 'false');
  await expect(extensions).toHaveAttribute('aria-expanded', 'true');
  await expect(api).toHaveAttribute('aria-expanded', 'false');

  await navigation.getByRole('link', { name: '기능', exact: true }).click();
  await expect(heading).toHaveText('기능');
  await openMenu();
  await expect(features).toHaveAttribute('aria-expanded', 'true');
  await expect(extensions).toHaveAttribute('aria-expanded', 'false');
  await expect(api).toHaveAttribute('aria-expanded', 'false');
});

test('sidebar labels fit on one line while the menu scrolls', async ({ page }) => {
  const mobile = page.viewportSize()!.width < 864;
  await page.setViewportSize({ width: mobile ? 320 : 1040, height: 480 });
  const clippedLabels: string[] = [];
  for (const locale of localeIds) {
    const prefix = locale === 'en' ? '' : locale + '/';
    await page.goto(docsUrl + prefix + 'api/editor-instance/');
    if (mobile) await page.locator('.docs-menu > summary').click();
    const scroller = page.locator(mobile ? '.docs-menu nav' : '.docs-sidebar');
    const navigation = mobile ? scroller : scroller.locator('.desktop-docs-nav');
    await navigation.locator('button[data-nav-toggle]').evaluateAll(buttons => {
      for (const button of buttons as HTMLButtonElement[]) {
        if (button.getAttribute('aria-expanded') === 'false') button.click();
      }
    });
    await expect(navigation.locator('button[data-nav-toggle][aria-expanded="false"]')).toHaveCount(0);
    await page.evaluate(async () => { await document.fonts.ready; });
    const sizes = await scroller.evaluate(element => ({ content: element.scrollHeight, available: element.clientHeight }));
    expect(sizes.content).toBeGreaterThan(sizes.available);
    const labels = navigation.locator(':is(a, .docs-nav-toggle) > span:not(.ui-icon):visible');
    const oversized = await labels.evaluateAll(elements => elements.flatMap(element => {
      const range = document.createRange();
      range.selectNodeContents(element);
      const textBounds = range.getBoundingClientRect();
      const labelBounds = element.getBoundingClientRect();
      const wraps = range.getClientRects().length > 1;
      const clips = textBounds.right > labelBounds.right + 0.5;
      return wraps || clips ? [`${element.textContent} (${textBounds.width.toFixed(1)}px in ${labelBounds.width.toFixed(1)}px)`] : [];
    }));
    clippedLabels.push(...oversized.map(label => `${locale}: ${label}`));
  }
  expect(clippedLabels).toEqual([]);
});

test('sidebar navigation keeps the current guide visible until the next example is ready', async ({ page }) => {
  const link = docsUrl + 'ko/features/link/';
  const bold = docsUrl + 'ko/features/bold/';
  await page.goto(link);
  await expect(page.getByRole('button', { name: '링크 추가' })).toBeVisible();

  const sidebar = page.locator('.docs-sidebar');
  await sidebar.evaluate(element => element.setAttribute('data-original-sidebar', ''));
  const mobileMenu = page.locator('.docs-menu');
  const mobile = await mobileMenu.isVisible();
  if (mobile) await mobileMenu.locator(':scope > summary').click();
  const navigation = mobile ? mobileMenu : sidebar.locator('.desktop-docs-nav');

  let releaseRequest!: () => void;
  const unblocked = new Promise<void>(resolve => { releaseRequest = resolve; });
  await page.route(bold, async route => {
    await unblocked;
    await route.continue();
  }, { times: 1 });

  try {
    await navigation.getByRole('link', { name: '굵게', exact: true }).click({ noWaitAfter: true });
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('링크');
    await expect(page.locator('.example-frame [contenteditable]')).toContainText('버튼을 전부 누르기 전에 서식 가이드를 읽어 보세요.');
  } finally {
    releaseRequest();
  }

  await expect(page).toHaveURL(bold);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('굵게');
  await expect(page.getByRole('button', { name: '굵게', exact: true })).toBeVisible();
  await expect(sidebar).toHaveAttribute('data-original-sidebar', '');
  await expect(navigation.getByRole('link', { name: '굵게', exact: true, includeHidden: true })).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://leeyujoo.com/yurich/ko/features/bold/');

  await page.goBack();
  await expect(page).toHaveURL(link);
  await expect(page.getByRole('button', { name: '링크 추가' })).toBeVisible();
  await expect(sidebar).toHaveAttribute('data-original-sidebar', '');
  await page.goForward();
  await expect(page).toHaveURL(bold);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('굵게');
});

test('grouped and standalone controls share the pale green example toolbar surface', async ({ page }) => {
  await page.goto(docsUrl + 'ko/features/heading/');
  const grouped = page.getByRole('group', { name: '제목' });
  await expect(grouped).toHaveCSS('background-color', 'rgb(232, 238, 235)');
  const surface = await grouped.evaluate(element => getComputedStyle(element).backgroundColor);
  const heading = grouped.getByRole('button', { name: '제목 2' });
  await expect(heading).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(heading).toHaveCSS('box-shadow', 'none');

  await page.goto(docsUrl + 'ko/extensions/block/');
  const callout = page.getByRole('button', { name: '안내 블록', exact: true });
  await expect(callout).toHaveCSS('background-color', surface);
  await expect(callout).toHaveCSS('box-shadow', 'none');
  await page.getByRole('textbox', { name: '편집기' }).click();
  await callout.click();
  await expect(callout).toHaveAttribute('aria-pressed', 'true');
  await expect(callout).toHaveCSS('background-color', 'rgb(9, 103, 70)');
  await expect(callout).toHaveCSS('color', 'rgb(255, 255, 255)');
});

test('the alignment buttons share a continuous surface and update the result', async ({ page }) => {
  await page.goto(docsUrl + 'ko/features/text-align/');
  const toolbar = page.getByRole('group', { name: '텍스트 정렬' });
  const buttons = toolbar.getByRole('button');
  await expect(buttons).toHaveCount(4);
  const bounds = await buttons.evaluateAll(elements => elements.map(element => {
    const { left, top, right, bottom } = element.getBoundingClientRect();
    return { left, top, right, bottom };
  }));
  for (let index = 1; index < bounds.length; index++) {
    const previous = bounds[index - 1];
    const current = bounds[index];
    const gap = current.top === previous.top ? current.left - previous.right : current.top - previous.bottom;
    expect(gap).toBeCloseTo(0, 2);
  }

  const editor = page.getByRole('textbox', { name: '편집기' });
  await editor.evaluate(element => {
    element.focus();
    window.getSelection()!.collapse(element.querySelector('p')!, 0);
  });
  const center = toolbar.getByRole('button', { name: '가운데' });
  await expect(center).toHaveCSS('box-shadow', 'none');
  await center.click();
  await expectPressedToolbarContrast(center);
  const result = page.getByRole('region', { name: '적용 결과' }).locator('p');
  await expect(result).toHaveCSS('text-align', 'center');

  const right = toolbar.getByRole('button', { name: '오른쪽' });
  await right.click();
  await expectPressedToolbarContrast(right);
  await expect(center).toHaveAttribute('aria-pressed', 'false');
  await expect(result).toHaveCSS('text-align', 'right');
});

async function pasteAtStart(editor: Locator, data: { html: string; text: string }) {
  await editor.evaluate(element => {
    element.focus();
    window.getSelection()!.collapse(element.querySelector('p') ?? element, 0);
  });
  await pasteInto(editor, data);
}

test('the empty editor hint is lighter than entered text and readable on the field', async ({ page }) => {
  await page.goto(docsUrl + 'ko/features/clipboard/');
  const editor = page.getByRole('textbox', { name: '여기에 서식 있는 글을 붙여넣으세요' });
  const { hint, text, background } = await editor.evaluate(element => {
    const style = getComputedStyle(element);
    return { hint: getComputedStyle(element, '::before').color, text: style.color, background: style.backgroundColor };
  });
  expect(contrastRatio(hint, background)).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(hint, text)).toBeGreaterThanOrEqual(3);
});

test('pasting the guide sample keeps only the enabled formats', async ({ page }) => {
  await page.goto(docsUrl + 'ko/features/clipboard/');
  const sample = page.locator('[data-clipboard-sample]');
  await expect(sample.locator('strong')).toHaveText('굵은 글자');
  await expect(sample.locator('em')).toHaveText('기울인 글자');
  await expect(sample.getByRole('link', { name: '링크' })).toBeVisible();

  const editor = page.getByRole('textbox', { name: '여기에 서식 있는 글을 붙여넣으세요' });
  await pasteAtStart(editor, { html: await sample.innerHTML(), text: await sample.innerText() });

  const result = page.getByRole('region', { name: '적용 결과' });
  await expect(result.locator('strong')).toHaveText('굵은 글자');
  await expect(result.locator('em')).toHaveCount(0);
  await expect(result.getByRole('link', { name: '링크' })).toHaveAttribute('href', 'https://example.com/');
  await expect(result.getByLabel('출력')).toHaveText(
    '<p><strong>굵은 글자</strong> · 기울인 글자 · <a href="https://example.com/">링크</a></p>',
  );
});

test('pasting the guide notes retains the heading, inline code, and features link', async ({ page }) => {
  await page.goto(docsUrl + 'ko/features/clipboard/');
  const guide = page.getByRole('main');
  const features = guide.locator('p').getByRole('link', { name: '기능', exact: true });
  await expect(features).toHaveAttribute('href', docsUrl + 'ko/features/');
  const notes = await guide.locator('#behavior').evaluate((heading, href) => {
    const link = heading.parentElement!.querySelector('p a[href="' + href + '"]')!;
    const selection = document.createRange();
    selection.setStartBefore(heading);
    selection.setEndAfter(link.closest('p')!);
    const excerpt = document.createElement('div');
    excerpt.append(selection.cloneContents());
    return { html: excerpt.innerHTML, text: excerpt.textContent ?? '' };
  }, docsUrl + 'ko/features/');

  const editor = guide.getByRole('textbox', { name: '여기에 서식 있는 글을 붙여넣으세요' });
  await pasteAtStart(editor, notes);

  const result = guide.getByRole('region', { name: '적용 결과' });
  await expect(result.getByRole('heading', { level: 2, name: '동작 알아두기' })).toBeVisible();
  await expect(result.locator('code').filter({ hasText: /^Code$/ })).toBeVisible();
  await expect(result.getByRole('link', { name: '기능', exact: true })).toHaveAttribute('href', docsUrl + 'ko/features/');
});

test('saving, restoring, and deleting a draft update browser storage', async ({ page }) => {
  const preview = page.locator('#persistence-preview');
  const editor = preview.getByRole('textbox', { name: '편집 중인 초안' });
  const result = preview.getByRole('region', { name: '저장된 HTML', exact: true });
  const save = preview.getByRole('button', { name: '초안 저장', exact: true });
  const restore = preview.getByRole('button', { name: '저장한 초안 불러오기' });
  const remove = preview.getByRole('button', { name: '저장한 초안 삭제' });
  const status = preview.getByRole('status');

  const articleModule = '**/ko/article';
  let releaseArticle!: () => void;
  const articleCanLoad = new Promise<void>(resolve => { releaseArticle = resolve; });
  await page.route(articleModule, async route => {
    await articleCanLoad;
    await route.continue();
  }, { times: 1 });
  try {
    await Promise.all([page.waitForRequest(articleModule), page.goto(docsUrl + 'ko/#save-and-restore-html')]);
    await expect(editor).toBeVisible();
  } finally {
    releaseArticle();
  }
  await expect(restore).toBeDisabled();
  await expect(remove).toBeDisabled();
  await expect(result).toContainText('저장된 초안이 없습니다.');

  await editor.fill('Saved draft');
  await expect(result).not.toContainText('Saved draft');
  await save.click();
  await expect(result).toContainText('<p>Saved draft</p>');
  await expect(status).toHaveText('이 브라우저에 초안을 저장했습니다.');

  await editor.fill('Unsaved edit');
  await expect(result).toContainText('<p>Saved draft</p>');
  await expect(status).toHaveText('편집 중인 초안이 저장본과 다릅니다.');
  await restore.click();
  await expect(editor).toHaveText('Saved draft');
  await expect(result).toContainText('<p>Saved draft</p>');
  await expect(status).toHaveText('저장한 초안을 불러왔습니다.');

  await page.reload();
  await expect(result).toContainText('<p>Saved draft</p>');
  await expect(restore).toBeEnabled();

  await editor.fill('Keep editing this draft');
  await remove.click();
  await expect(editor).toHaveText('Keep editing this draft');
  await expect(restore).toBeDisabled();
  await expect(remove).toBeDisabled();
  await expect(result).toContainText('저장된 초안이 없습니다.');
  await expect(status).toHaveText('저장한 초안을 삭제했습니다.');

  await page.reload();
  await expect(result).toContainText('저장된 초안이 없습니다.');
  await expect(restore).toBeDisabled();
  await expect(remove).toBeDisabled();
  await save.click();
  await expect(remove).toBeEnabled();
});

test('the form example submits the current HTML under the shared HTML guide', async ({ page }) => {
  await page.goto(docsUrl + 'ko/#save-and-restore-html');
  await expect(page.getByRole('heading', { level: 2, name: 'HTML 제출과 초안 복원' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3, name: '폼으로 HTML 제출하기' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3, name: '저장한 초안 이어서 편집하기' })).toBeVisible();
  await expect(page.locator('#submit-html + p')).toContainText('굵게 버튼을 누른 다음 게시글 제출');
  await expect(page.locator('#submit-html + p')).toContainText('<strong>금요일</strong>');

  const preview = page.locator('#article-preview');
  const editor = preview.getByRole('textbox', { name: '게시글 본문' });
  const bold = preview.getByRole('button', { name: '굵게', exact: true });
  const submit = preview.getByRole('button', { name: '게시글 제출', exact: true });
  const output = preview.getByLabel('출력');
  await expect(editor).toHaveText('툴바 오디션은 금요일에 열립니다.');
  await editor.focus();
  const editorBounds = (await editor.boundingBox())!;
  const submitBounds = (await submit.boundingBox())!;
  expect(submitBounds.y - editorBounds.y - editorBounds.height).toBeGreaterThanOrEqual(12);
  await editor.locator('p').evaluate(paragraph => {
    const text = paragraph.firstChild!;
    const start = text.textContent!.indexOf('금요일');
    const range = document.createRange();
    range.setStart(text, start);
    range.setEnd(text, start + '금요일'.length);
    const selection = window.getSelection()!;
    selection.removeAllRanges();
    selection.addRange(range);
  });
  await bold.click();
  await expect(bold).toHaveAttribute('aria-pressed', 'true');
  await expect(output).toHaveCount(0);
  await submit.click();
  await expect(output).toHaveText('<p>툴바 오디션은 <strong>금요일</strong>에 열립니다.</p>');
});

test('the React state example counts the initial document before focus and after editing', async ({ page }) => {
  await page.goto(docsUrl + 'ko/features/react-state/');
  const preview = page.locator('#react-state-preview');
  const editor = preview.getByRole('textbox');
  await expect(editor).toHaveText('테스트');
  const count = preview.getByRole('region', { name: '실행 예제' }).getByText(/^글자 수 /);
  await expect(count).toHaveText('글자 수 3');
  await expect(preview.locator('.workspace-instructions')).toContainText('글자 수 3');
  await editor.fill('테스트용');
  await expect(count).toHaveText('글자 수 4');
  await editor.selectText();
  await pasteInto(editor, { html: '<p>가<br>나</p><p>다</p>' });
  await expect(count).toHaveText('글자 수 5');
  await editor.fill('한👨‍👩‍👧‍👦👍🏽');
  await expect(count).toHaveText('글자 수 3');
});

test('feature guide links keep their language in the browser and published Markdown', async ({ page, request }) => {
  await page.goto(docsUrl + 'ko/features/ime/#behavior');
  const restore = page.getByRole('main').getByRole('link', { name: '저장한 초안을 불러올 때' });
  await expect(restore).toHaveAttribute('href', '/yurich/ko/#restore-a-draft');
  await expect(page.locator('.language-menu a[lang="en"]')).toHaveAttribute('href', '/yurich/features/ime/');
  for (const locale of ['ko', 'ja']) {
    const guide = await request.get(docsUrl + locale + '/features/code.md');
    expect(await guide.text()).toContain('](https://leeyujoo.com/yurich/' + locale + '/features/code-block/)');
  }
});

test('localized examples use the same phrases in the instructions, controls, editor, and source', async ({ page }) => {
  await page.goto(docsUrl + 'ko/features/heading/');
  await expect(page.getByRole('button', { name: '제목 2' })).toBeVisible();
  const languages = page.locator('.language-menu');
  await languages.locator('summary').click();
  await languages.getByRole('link', { name: '日本語', exact: true }).click();
  await expect(page).toHaveURL(docsUrl + 'ja/features/heading/');
  const editor = page.getByRole('textbox', { name: 'エディター' });
  const preview = page.getByRole('region', { name: '適用結果' });
  const format = page.getByRole('button', { name: '見出し 2' });
  await editor.getByText('ツールバーは自分で作る', { exact: true }).click();
  await expect(page.locator('.workspace-instructions').first()).toContainText('見出し 2');
  await format.click();
  await expect(preview.getByRole('heading', { name: 'ツールバーは自分で作る' })).toBeVisible();
  await page.getByRole('tab', { name: 'コード', exact: true }).click();
  const code = page.getByRole('tabpanel', { name: 'コード', exact: true });
  await expect(code).toContainText('ツールバーは自分で作る');
  await expect(code).toContainText('見出し 2');

  await page.goto(docsUrl + 'ja/extensions/');
  await expect(page.locator('main')).toContainText('ハイライト');
  await expect(page.locator('main')).not.toContainText('{{copy:');

  await page.goto(docsUrl + 'de/');
  const demo = page.locator('#live-demo');
  await expect(demo.getByRole('heading', { name: 'Teste deine eigene Werkzeugleiste' })).toBeVisible();
  await expect(demo.getByRole('button', { name: 'Rückgängig' })).toBeVisible();
  const article = page.locator('#article-preview');
  await expect(article.getByRole('textbox', { name: 'Artikeltext' })).toContainText('Freitag');
  await expect(article.getByRole('button', { name: 'Artikel absenden' })).toBeVisible();
  await expect(page.locator('#submit-html + p')).toContainText('<strong>Freitag</strong>');
});

test('export output reflects the edit when export is clicked', async ({ page }) => {
  await page.goto(docsUrl + 'features/html-and-json/');
  const editor = page.getByRole('textbox', { name: 'Editor' });
  const result = page.getByRole('region', { name: 'Example result' });
  await editor.fill('Updated export');
  await expect(result).toContainText('Updated export');
  const expectedHTML = await result.locator('.rendered-document').innerHTML();
  await page.getByRole('button', { name: 'Export' }).click();
  const output = result.getByLabel('Output');
  await expect(output).toContainText('"text": "Updated export"');
  expect(JSON.parse(await output.innerText()).html).toBe(expectedHTML);
});

test('the autocomplete example keeps suggestions visible in arrow-key order', async ({ page }) => {
  await page.goto(docsUrl + 'ko/features/suggestion/');
  const editor = page.getByRole('textbox', { name: '편집기' });
  await editor.focus();
  await editor.evaluate(element => element.scrollIntoView({ block: 'end' }));
  await page.keyboard.insertText('@');
  const options = page.getByRole('option');
  await expect(options).toHaveText(['유주', 'John Smith']);
  const gap = await options.evaluateAll(([first, second]) =>
    second.getBoundingClientRect().top - first.getBoundingClientRect().bottom);
  expect(gap).toBeGreaterThanOrEqual(0);
  await expect(page.getByRole('listbox')).toBeInViewport({ ratio: 1 });
  const selected = page.getByRole('option', { selected: true });
  await expect(selected).toHaveText('유주');
  await page.keyboard.press('ArrowDown');
  await expect(selected).toHaveText('John Smith');
  await page.keyboard.press('ArrowUp');
  await expect(selected).toHaveText('유주');
  await expect(editor).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(editor.locator('[data-mention-id="42"]')).toHaveText('@유주');
  await expect(page.getByRole('listbox')).toHaveCount(0);
});

test('resizing the guide does not scroll back to an open suggestion list', async ({ page }) => {
  await page.setViewportSize({ width: 1220, height: 500 });
  await page.goto(docsUrl + 'ko/features/suggestion/');
  await page.getByRole('textbox', { name: '편집기' }).click();
  await page.keyboard.insertText('@');
  const menu = page.getByRole('listbox');
  await expect(menu).toBeInViewport({ ratio: 1 });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(menu).not.toBeInViewport();
  await page.setViewportSize({ width: 1150, height: 500 });
  await settle(page);
  await expect(menu).not.toBeInViewport();
});

test('the autocomplete example offers the full name used in the search guide', async ({ page }) => {
  await page.goto(docsUrl + 'ko/features/suggestion/');
  const editor = page.getByRole('textbox', { name: '편집기' });
  await expect(page.getByRole('table')).toContainText('John Smith');
  await editor.focus();
  await page.keyboard.insertText('@John');
  await expect(page.getByRole('option')).toHaveText('John Smith');
  await page.keyboard.press('Enter');
  await expect(editor.locator('[data-mention-id="7"]')).toHaveText('@John Smith');
  await page.keyboard.insertText(' @John');
  await expect(page.getByRole('option')).toHaveText('John Smith');
  await page.keyboard.press('Space');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(editor).toHaveText('@John Smith @John');
});
