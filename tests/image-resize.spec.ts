import { expect, test, type Page } from '@playwright/test';
import { getHTML, getJSON, html, openHarness } from './helpers';

const src = 'https://media.example.test/photo.svg';
const original = `<p>가<img src="${src}" alt="사진" width="100" height="50">나</p>`;
const corner = (page: Page, direction = 'se') => page.locator(`[data-yurich-resize="${direction}"]`);

test.beforeEach(async ({ page }) => {
  await page.route(src, route => route.fulfill({
    contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"/>',
  }));
  await openHarness(page);
  await page.evaluate(source => {
    const viewport = document.head.appendChild(document.createElement('meta'));
    viewport.name = 'viewport';
    viewport.content = 'width=device-width, initial-scale=1';
    const { editors: { a }, Image } = window.harness;
    a.setOptions({ extensions: [...a.extensions, Image], maxLength: 2 });
    a.setHTML(source, { history: false });
  }, original);
  const image = page.locator('.editor-a img');
  await image.evaluate(node => (node as HTMLImageElement).decode());
});

async function point(page: Page, direction = 'se') {
  const box = (await corner(page, direction).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function expectAligned(page: Page) {
  await expect.poll(async () => {
    const box = (await page.locator('.editor-a img').boundingBox())!;
    const handle = await point(page);
    return Math.hypot(handle.x - box.x - box.width, handle.y - box.y - box.height);
  }).toBeLessThan(1);
}

async function drag(page: Page, dx: number, dy: number, direction = 'se') {
  const { x, y } = await point(page, direction);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
  await page.mouse.move(x + dx, y + dy, { steps: 4 });
}

test('resize previews the image without writing to the document and commits a single undo step', async ({ page }) => {
  const image = page.locator('.editor-a img');
  await image.click();
  await expect(page.locator('[data-yurich-resize]')).toHaveCount(4);
  await drag(page, 60, 30);
  await expect(image).toHaveCSS('width', '160px');
  await expect(image).toHaveCSS('height', '80px');
  await expectAligned(page);
  expect(await html(page)).toBe(original);
  expect(await page.evaluate(() => window.harness.editors.a.history.canUndo())).toBe(false);
  await page.mouse.up();
  const changed = `<p>가<img src="${src}" alt="사진" width="160">나</p>`;
  expect(await getHTML(page)).toBe(changed);
  await expectAligned(page);
  expect((await getJSON(page)).content[0].content?.[1].attrs).toEqual({ src, alt: '사진', width: '160' });
  expect(await page.evaluate(() => {
    const { a } = window.harness.editors;
    return [a.getCharacterCount(), a.isActive('image')];
  })).toEqual([2, true]);
  await page.evaluate(() => window.harness.editors.a.history.undo());
  expect(await getHTML(page)).toBe(original);
  await expect(corner(page)).toBeVisible();
  expect(await page.evaluate(() => window.harness.editors.a.history.canUndo())).toBe(false);
  await page.evaluate(() => window.harness.editors.a.history.redo());
  expect(await getHTML(page)).toBe(changed);
  await expect(corner(page)).toBeVisible();
});

test('each corner can grow and shrink the image and dragging is bounded by the paragraph', async ({ page }) => {
  await page.locator('.editor-a').evaluate(root => root.style.width = '240px');
  await page.locator('.editor-a img').click();
  for (const [direction, dx, dy, width] of [
    ['nw', -24, -12, 124], ['ne', 0, 12, 100], ['sw', 10, -5, 90], ['se', 350, 0, 240],
  ] as const) {
    await drag(page, dx, dy, direction);
    await page.mouse.up();
    await expect(page.locator('.editor-a img')).toHaveAttribute('width', String(width));
    await expect(page.locator('.editor-a img')).toHaveCSS('height', width / 2 + 'px');
  }
});

test('escape, read-only mode and replacement cancel a drag without leaving handles or history', async ({ page }) => {
  const image = page.locator('.editor-a img');
  for (const action of ['escape', 'lock', 'replace']) {
    await image.click();
    await drag(page, 20, 0);
    await expect(image).toHaveCSS('width', '120px');
    if (action === 'escape') await page.keyboard.press('Escape');
    if (action === 'lock') await page.evaluate(() => window.harness.editors.a.setEditable(false));
    if (action === 'replace') await page.evaluate(() => window.harness.editors.a.setHTML('<p>글</p>', { history: false }));
    await page.mouse.up();
    await expect(corner(page)).toHaveCount(0);
    await page.evaluate(() => window.harness.editors.a.setEditable(true));
    if (action !== 'replace') await expect(image).toHaveCSS('width', '100px');
    expect(await getHTML(page)).toBe(action === 'replace' ? '<p>글</p>' : original);
    expect(await page.evaluate(() => window.harness.editors.a.history.canUndo())).toBe(false);
  }
});

test('disabling drag still allows updateImage and removes the active handles', async ({ page }) => {
  const image = page.locator('.editor-a img');
  await image.click();
  await page.evaluate(() => {
    const { editors: { a }, Image } = window.harness;
    a.setOptions({ extensions: [Image.configure({ resize: false })] });
  });
  await expect(corner(page)).toHaveCount(0);
  await image.click();
  await expect(corner(page)).toHaveCount(0);
  await page.evaluate(() => window.harness.editors.a.execute('updateImage', { width: 125 }));
  await expect(image).toHaveAttribute('width', '125');
  await page.evaluate(() => {
    const { editors: { a }, Image } = window.harness;
    a.setOptions({ extensions: [Image] });
  });
  await expect(corner(page)).toBeVisible();
});

test('a centered image uses its CSS width and respects the rendered limit', async ({ page }) => {
  const image = page.locator('.editor-a img');
  await page.addStyleTag({ content: `
    .editor-a { width: 260px }
    .editor-a p { display: contents }
    .editor-a img { display: block; margin: 0 auto; padding: 8px; border: 5px solid; max-width: 150px }
  ` });
  await image.click();
  await drag(page, 24, 12);
  await page.mouse.up();
  await expect(image).toHaveAttribute('width', '124');
  await drag(page, 80, 40);
  await page.mouse.up();
  await expect(image).toHaveAttribute('width', '150');
});

test('shrinking a wide image keeps the previewed width and growing respects fixed margins', async ({ page }) => {
  const image = page.locator('.editor-a img');
  await page.locator('.editor-a').evaluate(root => root.style.width = '260px');
  await page.evaluate(url => window.harness.editors.a.setHTML(`<p><img src="${url}" width="400"></p>`), src);
  await image.click();
  await drag(page, 20, 10, 'nw');
  await expect(image).toHaveCSS('width', '380px');
  await page.mouse.up();
  await expect(image).toHaveAttribute('width', '380');
  await page.addStyleTag({ content: '.editor-a img { display: block; margin-inline: 20px }' });
  await page.evaluate(() => window.harness.editors.a.execute('updateImage', { width: 100 }));
  await expectAligned(page);
  await drag(page, 180, 0);
  await page.mouse.up();
  await expect(image).toHaveAttribute('width', '220');
  await drag(page, 40, 20);
  await expect(image).toHaveCSS('width', '220px');
  await page.mouse.up();
  await expect(image).toHaveAttribute('width', '220');
});

test('handles track layout shifts and use the same scale as the editor', async ({ page }) => {
  const image = page.locator('.editor-a img');
  await page.locator('#root').evaluate(parent => parent.style.transform = 'scale(0.5)');
  await image.click();
  await page.locator('#toolbar-a').evaluate(bar => bar.style.paddingBottom = '60px');
  await expectAligned(page);
  await drag(page, 20, 10);
  await page.mouse.up();
  await expect(image).toHaveAttribute('width', '140');
});

test('handles follow layout shifts when the editor shows only part of an image', async ({ page }) => {
  await page.addStyleTag({ content: '.editor-a { height: 62px; overflow: auto }' });
  await page.evaluate(url => window.harness.editors.a.setHTML(`<p><img src="${url}" width="300"></p>`), src);
  await page.locator('.editor-a img').click();
  await page.locator('.editor-a').evaluate(root => root.scrollTop = root.scrollHeight);
  await expectAligned(page);
  await page.locator('#toolbar-a').evaluate(bar => bar.style.paddingBottom = '60px');
  await expectAligned(page);
});

for (const container of ['#root', '.editor-a p']) {
  test(`clipping the image in ${container} also clips its resize handles`, async ({ page }) => {
    await page.locator('.editor-a img').click();
    const { x, y } = await point(page);
    const panel = page.locator(container);
    const canDrag = () => page.evaluate(({ x, y }) =>
      !!document.elementFromPoint(x, y)?.closest('[data-yurich-resize]'), { x, y });
    await panel.evaluate((root, bottom) => {
      root.style.height = bottom - root.getBoundingClientRect().top - 25 + 'px';
    }, y);
    await expect.poll(canDrag).toBe(true);
    await panel.evaluate(root => root.style.overflow = 'auto');
    await expect.poll(canDrag).toBe(false);
    await panel.evaluate(root => root.style.overflow = 'visible');
    await expect.poll(canDrag).toBe(true);
  });
}

test('handles follow a selected image into a new block and recover when its clip reopens', async ({ page }) => {
  const errors: Error[] = [];
  page.on('pageerror', error => errors.push(error));
  await page.addStyleTag({ content: '.editor-a h2 { margin: 0; overflow: hidden; height: 24px }' });
  const image = page.locator('.editor-a img');
  await image.click();
  await page.evaluate(() => window.harness.editors.a.execute('setHeading', 2));
  const heading = page.locator('.editor-a h2');
  const canDrag = () => image.evaluate(node => {
    const { right, bottom } = node.getBoundingClientRect();
    return !!document.elementFromPoint(right - 2, bottom - 2)?.closest('[data-yurich-resize]');
  });
  await expectAligned(page);
  await expect.poll(canDrag).toBe(false);
  for (const height of ['90px', '0px', '90px']) {
    await heading.evaluate((node, value) => node.style.height = value, height);
    await expect.poll(canDrag).toBe(height !== '0px');
  }
  await drag(page, 20, 10);
  await page.mouse.up();
  await expect(image).toHaveAttribute('width', '120');
  expect(errors).toEqual([]);
});

test('a zoomed editor converts pointer movement to CSS pixels once', async ({ page }) => {
  await page.locator('#root').evaluate(parent => parent.style.zoom = '80%');
  const image = page.locator('.editor-a img');
  await image.click();
  await drag(page, 24, 12);
  await page.mouse.up();
  await expect(image).toHaveAttribute('width', '130');
  await expectAligned(page);
});

test('handles do not cover a neighboring photo or overlap on small images', async ({ page }) => {
  await page.evaluate(url => window.harness.editors.a.setHTML(
    `<p><img src="${url}" width="100"><img src="${url}" width="16"></p>`), src);
  const images = page.locator('.editor-a img');
  await images.first().click();
  await images.last().click();
  for (const direction of ['nw', 'ne', 'sw', 'se']) {
    const target = await point(page, direction);
    expect(await page.evaluate(({ x, y }) =>
      document.elementFromPoint(x, y)?.closest('[data-yurich-resize]')?.getAttribute('data-yurich-resize'), target))
      .toBe(direction);
  }
});

test('handles follow the image on scroll and disappear when selection moves away', async ({ page }) => {
  const image = page.locator('.editor-a img');
  await page.locator('.editor-a').evaluate(root => {
    root.style.height = '66px';
    root.style.overflow = 'auto';
    root.querySelector('p')!.style.marginBlock = '24px';
  });
  await image.click();
  await page.locator('.editor-a').evaluate(root => root.scrollTop = 18);
  await expect.poll(async () => {
    const box = (await image.boundingBox())!;
    const handle = await point(page);
    return Math.abs(handle.y - box.y - box.height);
  }).toBeLessThan(1);
  await page.evaluate(() => getSelection()!.collapse(window.harness.editors.a.el!.firstChild, 0));
  await expect(corner(page)).toHaveCount(0);
  await image.click();
  await page.locator('.editor-b').focus();
  await expect(corner(page)).toHaveCount(0);
});

test('a touch drag resizes without scrolling and touch cancellation rolls back the preview @mobile-chrome', async ({ page }) => {
  await page.locator('.editor-a').evaluate(root => root.style.marginBottom = '200vh');
  const image = page.locator('.editor-a img');
  await image.tap();
  const scroll = await page.evaluate(() => scrollY);
  const session = await page.context().newCDPSession(page);
  for (const cancel of [true, false]) {
    const { x, y } = await point(page);
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 50, y: y + 25 }] });
    await expect(image).toHaveCSS('width', '150px');
    await session.send('Input.dispatchTouchEvent', { type: cancel ? 'touchCancel' : 'touchEnd', touchPoints: [] });
    await expect(image).toHaveCSS('width', cancel ? '100px' : '150px');
    await expect(image).toHaveAttribute('width', cancel ? '100' : '150');
    expect(await page.evaluate(() => scrollY)).toBe(scroll);
  }
});

test('a single touch move to the margin limit keeps its preview width on release @mobile-chrome', async ({ page }) => {
  await page.addStyleTag({ content: '.editor-a { width: 260px } .editor-a img { display: block; margin-inline: 20px }' });
  const image = page.locator('.editor-a img');
  await image.tap();
  const { x, y } = await point(page);
  const session = await page.context().newCDPSession(page);
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 190, y }] });
  await expect(image).toHaveCSS('width', '220px');
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(image).toHaveAttribute('width', '220');
});
