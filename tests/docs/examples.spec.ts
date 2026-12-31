import { expect, type Locator } from '@playwright/test';
import { pasteInto } from '../harness/helpers';
import { contrastRatio, expectPressedToolbarContrast } from './contrast';
import { test } from './fixtures';

test('grouped and standalone controls share the pale green example toolbar surface', async ({ docsUrl, page }) => {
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
  await callout.click();
  await expect(page.getByRole('textbox').locator('aside')).toHaveCount(1);
  await expect(callout).toHaveAttribute('aria-pressed', 'true');
  await expect(callout).toHaveCSS('background-color', 'rgb(9, 103, 70)');
  await expect(callout).toHaveCSS('color', 'rgb(255, 255, 255)');
});

test('the alignment buttons share a continuous surface and update the result', async ({ docsUrl, page }) => {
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

test('formatting before typing targets only the editor that owns the button', async ({ docsUrl, page }) => {
  await page.goto(docsUrl + 'ko/');
  for (const selector of ['#live-demo', '#article-preview']) {
    const example = page.locator(selector);
    const editor = example.getByRole('textbox');
    const bold = example.getByRole('button', { name: '굵게', exact: true });
    await bold.press('Enter');
    await expect(editor).toBeFocused();
    await expect(bold).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.type('X');
    await expect(editor.locator('strong').filter({ hasText: 'X' })).toHaveText('X');
  }
  await expect(page.locator('#article-preview').getByLabel('출력')).toHaveCount(0);
});

test('a custom toolbar action uses the restored link when activated by keyboard', async ({ docsUrl, page }) => {
  await page.goto(docsUrl + 'ko/');
  const demo = page.locator('#live-demo');
  const link = demo.getByRole('button', { name: '링크', exact: true });
  const editor = demo.getByRole('textbox');
  await editor.locator('a').first().evaluate(el => {
    el.closest<HTMLElement>('[contenteditable]')!.focus();
    getSelection()!.collapse(el.firstChild, 1);
  });
  await expect(link).toHaveAttribute('aria-pressed', 'true');
  await link.focus();
  await page.evaluate(() => {
    getSelection()!.removeAllRanges();
    document.dispatchEvent(new Event('selectionchange'));
  });
  await expect(link).toHaveAttribute('aria-pressed', 'true');
  await link.press('Enter');
  await expect(editor).toBeFocused();
  await expect(editor.locator('a')).toHaveCount(0);
});

test('moving to the toolbar before selectionchange keeps the latest link', async ({ docsUrl, page }) => {
  await page.goto(docsUrl + 'ko/');
  const demo = page.locator('#live-demo');
  const link = demo.getByRole('button', { name: '링크', exact: true });
  const editor = demo.getByRole('textbox');
  await editor.locator('h2').click();
  await expect(demo.getByRole('button', { name: '제목 2', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await link.evaluate(button => {
    const anchor = document.querySelector('#live-demo [contenteditable] a')!;
    const selection = getSelection()!;
    selection.collapse(anchor.firstChild, 1);
    button.focus();
    selection.removeAllRanges();
    document.dispatchEvent(new Event('selectionchange'));
  });
  await expect(link).toHaveAttribute('aria-pressed', 'true');
  await link.press('Enter');
  await expect(editor).toBeFocused();
  await expect(editor.locator('a')).toHaveCount(0);
});

test('work title requires selected text and can be removed at a caret', async ({ docsUrl, page }) => {
  await page.goto(docsUrl + 'ko/extensions/extension-object/');
  const button = page.getByRole('button', { name: '작품명', exact: true });
  const editor = page.getByRole('textbox');
  await expect(button).toBeDisabled();
  await editor.evaluate(el => {
    el.focus();
    const text = el.querySelector('p')!.firstChild!;
    const start = text.textContent!.indexOf('햄릿');
    getSelection()!.setBaseAndExtent(text, start, text, start + 2);
  });
  await expect(button).toBeEnabled();
  await page.keyboard.press('Shift+Tab');
  await expect(button).toBeFocused();
  await page.keyboard.press('Enter');
  const citation = editor.locator('cite[data-id="42"]');
  await expect(citation).toHaveText('햄릿');
  await citation.evaluate(el => getSelection()!.collapse(el.firstChild, 1));
  await button.click();
  await expect(citation).toHaveCount(0);
  await expect(editor).toContainText('햄릿');
});

async function pasteAtStart(editor: Locator, data: { html: string; text: string }) {
  await editor.evaluate(element => {
    element.focus();
    window.getSelection()!.collapse(element.querySelector('p') ?? element, 0);
  });
  await pasteInto(editor, data);
}

test('the empty editor hint is lighter than entered text and readable on the field', async ({ docsUrl, page }) => {
  await page.goto(docsUrl + 'ko/features/clipboard/');
  const editor = page.getByRole('textbox', { name: '여기에 서식 있는 글을 붙여넣으세요' });
  const { hint, text, background } = await editor.evaluate(element => {
    const style = getComputedStyle(element);
    return { hint: getComputedStyle(element, '::before').color, text: style.color, background: style.backgroundColor };
  });
  expect(contrastRatio(hint, background)).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(hint, text)).toBeGreaterThanOrEqual(3);
});

test('pasting the guide sample keeps only the enabled formats', async ({ docsUrl, page }) => {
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

test('pasting the guide notes retains the heading, inline code, and features link', async ({ docsUrl, page }) => {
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

test('saving, restoring, and deleting a draft update browser storage', async ({ docsUrl, page }) => {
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

test('the form example submits the current HTML under the shared HTML guide', async ({ docsUrl, page }) => {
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

test('the React state example counts the initial document before focus and after editing', async ({ docsUrl, page }) => {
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

test('localized examples use the same phrases in the instructions, controls, editor, and source', async ({ docsUrl, page }) => {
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
  await expect(code).toContainText("useToolbarButton(editor, 'setHeading', 2)");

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

test('export output reflects the edit when export is clicked', async ({ docsUrl, page }) => {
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
