import { expect } from '@playwright/test';
import { localeIds } from '../../demo/i18n/locales';
import { test } from './fixtures';

test('a direct code link keeps the example tabs below the sticky header', async ({ docsUrl, page }) => {
  await page.goto(docsUrl + 'ko/features/link/#setup');
  const tabs = page.getByRole('tablist', { name: '실행 예제' });
  const code = tabs.getByRole('tab', { name: '코드' });
  await expect(code).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('heading', { name: '에디터에 추가하기' })).toBeInViewport();
  const header = (await page.locator('.site-header').boundingBox())!;
  await expect.poll(async () => (await tabs.boundingBox())!.y).toBeGreaterThanOrEqual(header.y + header.height);
});

test('navigation keeps one document shell and settles the incoming layout before it paints', async ({ docsUrl, page }) => {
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

test('sidebar navigation resets feature categories to the current branch', async ({ docsUrl, page }) => {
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

test('each page opens its own sidebar section and closes unrelated sections', async ({ docsUrl, page }) => {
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

test('sidebar labels fit on one line while the menu scrolls', async ({ docsUrl, page }) => {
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

test('sidebar navigation keeps the current guide visible until the next example is ready', async ({ docsUrl, page }) => {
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
