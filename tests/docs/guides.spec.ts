import { expect, type Locator } from '@playwright/test';
import { pasteInto, settle } from '../harness/helpers';
import { contrastRatio } from './contrast';
import { test } from './fixtures';

test('the image walkthrough separates the steps and compares upload options in HTML and Markdown', async ({ docsUrl, page, request }) => {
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
  expect(markdown).toContain("useToolbarButton(editor, 'pickImage')");
  expect(markdown).not.toContain("document.createElement('input')");
  expect(markdown).toMatch(/\{#try-it\}\n\n1\. .*이미지 삽입.*\n2\. /);
  expect(markdown).toMatch(/\{#behavior\}\n\n\|.*\|\n\| --- \| --- \|/);
});

test('image scenarios fit beside the description with both sidebars and above it on phones', async ({ docsUrl, page }) => {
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

test('the image guide inserts, resizes and removes an inline logo in both panes', async ({ docsUrl, page }) => {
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

test('the image picker replaces the original selection from the keyboard', async ({ docsUrl, page }) => {
  await page.goto(docsUrl + 'ko/features/image/');
  const editor = page.getByRole('textbox');
  await editor.evaluate(root => {
    root.focus();
    const text = root.querySelector('p')!.firstChild!;
    const start = text.textContent!.indexOf('Yurich');
    getSelection()!.setBaseAndExtent(text, start, text, start + 6);
  });
  await settle(page);
  const picker = page.waitForEvent('filechooser');
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', { name: '파일 선택' })).toBeFocused();
  await page.keyboard.press('Enter');
  await (await picker).setFiles('demo/public/favicon.png');
  await expect(editor.locator('img')).toHaveAttribute('src', /^blob:/);
  await expect(editor).toHaveText('에디터 이름은 입니다.');
});

test('chosen and dropped files stay local in the image guide', async ({ docsUrl, page }) => {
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

test('inline toolbar buttons format the next input before the editor has been clicked', async ({ docsUrl, page }) => {
  for (const [path, tag] of [
    ['features/bold', 'strong'], ['features/italic', 'em'], ['features/underline', 'u'],
    ['features/strikethrough', 's'], ['features/code', 'code'], ['extensions/mark', 'mark'],
  ]) {
    await page.goto(docsUrl + 'ko/' + path + '/');
    const editor = page.getByRole('textbox');
    const button = page.locator('.example-toolbar button');
    await button.click();
    await expect(editor).toBeFocused();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(editor.locator(tag)).toHaveCount(0);
    await page.keyboard.type('A');
    await expect(page.locator('[data-example-result] ' + tag)).toHaveText('A');
  }
});

test('block toolbar actions use the first paragraph until the reader picks another one', async ({ docsUrl, page }) => {
  const editor = page.getByRole('textbox');
  const result = page.locator('[data-example-result]');
  await page.goto(docsUrl + 'ko/features/heading/');
  await expect(editor.locator('p')).toHaveCount(2);
  const paragraphs = await editor.locator('p').allTextContents();
  const heading = page.getByRole('button', { name: '제목 2', exact: true });
  await heading.press('Enter');
  await expect(result.locator('h2')).toHaveText(paragraphs[0]);
  await page.getByRole('button', { name: '문단', exact: true }).click();
  await expect(result.locator('p')).toHaveText(paragraphs);
  await editor.locator('p').last().click();
  await heading.click();
  await expect(result.locator('h2')).toHaveText(paragraphs[1]);

  for (const [guide, tag] of [['ordered-list', 'ol li'], ['unordered-list', 'ul li'], ['blockquote', 'blockquote']]) {
    await page.goto(docsUrl + 'ko/features/' + guide + '/');
    const first = await editor.locator('p').first().innerText();
    await page.locator('.example-toolbar button').click();
    await expect(result.locator(tag)).toHaveText(first);
  }
});

test('linking without a selection inserts the URL, and linking a selection keeps its text', async ({ docsUrl, page }) => {
  await page.goto(docsUrl + 'ko/features/link/');
  const editor = page.getByRole('textbox');
  const link = page.getByRole('button', { name: '링크 추가' });
  const url = 'https://example.com/';
  page.on('dialog', dialog => dialog.accept(url));
  await expect(link).not.toHaveAttribute('aria-pressed');
  await link.click();
  await expect(editor.locator('a')).toHaveText(url);
  await expect(editor.locator('a')).toHaveAttribute('href', url);
  await editor.fill('Yurich');
  await editor.selectText();
  await link.click();
  await expect(editor.locator('a')).toHaveText('Yurich');
  await page.getByRole('button', { name: '링크 해제' }).click();
  await expect(editor.locator('a')).toHaveCount(0);
  await expect(editor).toHaveText('Yurich');
});

test('the merge button stays available during keyboard navigation', async ({ docsUrl, page }) => {
  await page.goto(docsUrl + 'ko/features/table/');
  const editor = page.getByRole('textbox');
  await editor.scrollIntoViewIfNeeded();
  const cells = editor.locator('td p');
  const left = (await cells.nth(0).boundingBox())!;
  const right = (await cells.nth(1).boundingBox())!;
  await page.mouse.move(left.x + 1, left.y + left.height / 2);
  await page.mouse.down();
  await page.mouse.move(right.x + right.width - 2, right.y + right.height / 2, { steps: 10 });
  await page.mouse.up();
  const merge = page.getByRole('button', { name: '셀 병합' });
  await expect(merge).toBeEnabled();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', { name: '표 삭제' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(merge).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(editor.locator('td[colspan="2"] p')).toHaveText(['사과', '포도']);
});

test('checklist controls align with the first line and wrapped text in both panels', async ({ docsUrl, page }) => {
  await page.goto(docsUrl + 'ko/features/task-list/');
  const editor = page.getByRole('textbox');
  await editor.evaluate(el => {
    el.focus();
    getSelection()!.selectAllChildren(el);
  });
  await pasteInto(editor, { html: '<ol><li data-checked="true">집에 가는 길에 과일 가게에 들러 빨간 사과 세 개 사기' +
    '<ul><li data-checked="false">포도 씻기</li></ul></li></ol>' });
  const items = page.locator('#task-list-preview .example-frame ol li[data-checked]');
  await expect(items).toHaveCount(4);
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const rows = await items.evaluateAll(items => items.map(item => {
      const box = item.querySelector('input')!.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(item.childNodes[1]);
      const lines = [...range.getClientRects()];
      return {
        center: Math.abs(box.y + box.height / 2 - lines[0].y - lines[0].height / 2),
        indent: lines.map(line => Math.round(line.left - lines[0].left)),
      };
    }));
    expect(rows[0].indent.length).toBeGreaterThan(1);
    for (const row of rows) {
      expect(row.center).toBeLessThanOrEqual(1);
      expect(row.indent.every(offset => offset === 0)).toBe(true);
    }
  }
});

test('checklist and table examples show the effects of their controls', async ({ docsUrl, page }) => {
  const editor = page.getByRole('textbox', { name: '편집기' });
  const result = page.getByRole('region', { name: '적용 결과' }).locator('.rendered-document');
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click();
  await page.goto(docsUrl + 'ko/features/task-list/');
  await click('체크리스트');
  await expect(result.getByRole('checkbox')).toHaveCount(1);
  await click('체크리스트');
  await expect(result.getByRole('checkbox')).toHaveCount(2);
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
});

test('TypeScript turns the untouched sample into highlighted code and preserves its text', async ({ docsUrl, page }) => {
  await page.goto(docsUrl + 'ko/features/code-highlight/');
  const editor = page.getByRole('textbox', { name: '편집기' });
  const result = page.getByRole('region', { name: '적용 결과' }).locator('.rendered-document');
  const typescript = page.getByRole('button', { name: 'TypeScript', exact: true });
  const sample = 'const fruit: string = "사과";';
  await expect(editor.locator('p')).toHaveText(sample);
  await expect(result.locator('p')).toHaveText(sample);
  await typescript.click();
  await expect(editor).toBeFocused();
  await expect(typescript).toHaveAttribute('aria-pressed', 'true');
  await expect(editor.locator('pre')).toHaveText(sample);
  await expect(result.locator('pre')).toHaveAttribute('data-language', 'ts');
  await expect(result.locator('pre')).toHaveText(sample);
  await expect(result.locator('pre span')).toHaveCount(0);
  await expectCodeBlockSurface(editor, result);
  if (await page.evaluate(() => !!CSS.highlights && typeof Highlight !== 'undefined' && typeof StaticRange !== 'undefined')) {
    await expect.poll(() => editor.evaluate(root => Array.from(CSS.highlights.values()).flatMap(group =>
      Array.from(group).filter(range => root.contains(range.startContainer))
        .map(range => range.startContainer.textContent!.slice(range.startOffset, range.endOffset)),
    ))).toEqual(expect.arrayContaining(['const', 'string', '"사과"']));
  }
  await page.getByRole('button', { name: '코드 블록', exact: true }).click();
  await expect(editor.locator('p')).toHaveText(sample);
  await expect(result.locator('p')).toHaveText(sample);
  await page.reload();
  await typescript.press('Enter');
  await expect(result.locator('pre')).toHaveAttribute('data-language', 'ts');
});

test('the code block preview uses a distinct background inside a bordered editor', async ({ docsUrl, page }) => {
  await page.goto(docsUrl + 'ko/features/code-block/');
  const editor = page.getByRole('textbox', { name: '편집기' });
  const result = page.getByRole('region', { name: '적용 결과' }).locator('.rendered-document');
  await expect(editor).toHaveCSS('border-top-style', 'solid');
  await page.getByRole('button', { name: '코드 블록', exact: true }).click();
  const block = editor.locator('pre');
  await expect(block).toHaveText("editor.execute('toggleBold');");
  await expectCodeBlockSurface(editor, result);
});

test('the result reflects bold being applied and removed', async ({ docsUrl, page }) => {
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

test('the IME example labels the HTML next to the rendered result', async ({ docsUrl, page }) => {
  await page.goto(docsUrl + 'ko/features/ime/');
  const editor = page.getByRole('textbox');
  const result = page.getByRole('region', { name: '적용 결과' });
  await editor.focus();
  await page.keyboard.insertText('한글');
  await expect(result.locator('.rendered-document')).toHaveText('한글');
  await expect(result.getByLabel('HTML')).toHaveText('<p>한글</p>');
  await expect(editor).toBeFocused();
});

test('the autocomplete example keeps suggestions visible in arrow-key order', async ({ docsUrl, page }) => {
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

test('resizing the guide does not scroll back to an open suggestion list', async ({ docsUrl, page }) => {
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

test('the autocomplete example offers the full name used in the search guide', async ({ docsUrl, page }) => {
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
