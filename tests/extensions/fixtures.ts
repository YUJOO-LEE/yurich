import type { Page } from '@playwright/test';
import { openHarness } from '../harness/helpers';

export async function openBlock(page: Page, feature: 'TaskList' | 'Table' | 'CodeHighlight', source: string, codec?: 'markdown') {
  await openHarness(page, codec ? '/tests/harness/?markdown' : undefined);
  await page.evaluate(([key, html]) => {
    const editor = window.harness.editors.a;
    editor.setOptions({ extensions: [window.harness[key]] });
    editor.setHTML(html, { history: false });
    editor.focus();
  }, [feature, source] as const);
  return page.locator('.editor-a');
}
