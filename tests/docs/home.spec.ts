import { expect } from '@playwright/test';
import { expectPressedToolbarContrast } from './contrast';
import { test } from './fixtures';

test('home sections align with the header and footer at the same viewport width', async ({ docsUrl, page }) => {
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

test('the live demo keeps related controls together on the toolbar surface', async ({ docsUrl, page }) => {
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

test('the live demo switches output without shifting the landing hero', async ({ docsUrl, page }) => {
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

test('the live demo visibly distinguishes a blockquote from its original paragraph', async ({ docsUrl, page }) => {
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

test('a direct link to the home highlights stays aligned after the live demo mounts', async ({ docsUrl, page }) => {
  await page.goto(docsUrl + 'ko/#highlights');
  await expect(page.locator('#live-demo').getByRole('textbox', { name: '편집기' })).toBeVisible();
  const heading = page.getByRole('heading', { name: '주요 특징', exact: true });
  await expect.poll(() => heading.evaluate(element => Math.abs(
    element.getBoundingClientRect().top - parseFloat(getComputedStyle(element).scrollMarginTop),
  ))).toBeLessThan(2);
});

test('editor fields share the same focus transition around their thin border', async ({ docsUrl, page }) => {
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

test('editable text shares a yellow selection background across the demo and documentation', async ({ docsUrl, page }) => {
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

test('long content scrolls inside the live demo and the documentation examples', async ({ docsUrl, page }) => {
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
