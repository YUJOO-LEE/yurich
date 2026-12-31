import type { Page } from '@playwright/test';
import { openHarness } from '../../harness/helpers';

export const openSuggestions = async (page: Page, mode = '') => {
  await openHarness(page, '/tests/harness/?suggestions' + mode);
  const editor = page.locator('.editor-a');
  await editor.focus();
  return editor;
};

export const mention = '<span data-mention-id="42" contenteditable="false">@유주</span>';
