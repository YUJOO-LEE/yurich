import { formatTypedText, isMarkActive } from './marks';
import { getRange } from './selection';
import type { MarkSpec } from './types';

export const createTypingMarks = () => {
  let caret: Node | null = null;
  let offset = 0;
  const marks = new Map<MarkSpec, boolean>();

  const atCaret = (range: Range | null): boolean => !!range?.collapsed &&
    caret === range.startContainer && offset === range.startOffset;

  const clear = (): void => {
    caret = null;
    marks.clear();
  };

  const follow = (range: Range | null): void => {
    if (!range?.collapsed) return clear();
    caret = range.startContainer;
    offset = range.startOffset;
  };

  const sync = (range: Range | null): void => {
    if (caret && !atCaret(range)) clear();
  };

  return {
    composing: false,
    clear,
    sync,
    follow,
    toggle(root: HTMLElement, range: Range, spec: MarkSpec): void {
      sync(range);
      follow(range);
      marks.set(spec, !(marks.get(spec) ?? isMarkActive(root, range, spec)));
    },
    isActive(root: HTMLElement, range: Range, spec: MarkSpec): boolean {
      const pending = atCaret(range) ? marks.get(spec) : undefined;
      return pending ?? isMarkActive(root, range, spec);
    },
    applyToInput(root: HTMLElement, text: string): boolean {
      if (!caret) return false;
      const range = text ? getRange(root) : null;
      if (range) formatTypedText(root, range, text, marks);
      return true;
    },
  };
};
