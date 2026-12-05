import { formatTypedText, isMarkActive } from './marks';
import { getRange } from './selection';
import type { MarkSpec } from './types';

export const createTypingMarks = () => {
  let caret: { node: Node; offset: number } | null = null;
  const marks = new Map<MarkSpec, boolean>();

  const atCaret = (range: Range | null): boolean => !!range?.collapsed &&
    caret?.node === range.startContainer && caret.offset === range.startOffset;

  const clear = (): void => {
    caret = null;
    marks.clear();
  };

  const follow = (range: Range | null): void => {
    if (range?.collapsed) caret = { node: range.startContainer, offset: range.startOffset };
    else clear();
  };

  const sync = (range: Range | null): void => {
    if (caret && !atCaret(range)) clear();
  };

  return {
    clear,
    sync,
    prepare(root: HTMLElement): void {
      if (caret) sync(getRange(root));
    },
    trackInput(root: HTMLElement): void {
      if (caret) follow(getRange(root));
    },
    toggle(root: HTMLElement, range: Range, spec: MarkSpec): boolean {
      if (!range.collapsed || (spec.tag !== 'strong' && spec.tag !== 'em')) return false;
      sync(range);
      follow(range);
      marks.set(spec, !(marks.get(spec) ?? isMarkActive(root, range, spec)));
      return true;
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
