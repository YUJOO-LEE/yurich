import { isMarkActive } from './marks';
import type { MarkSpec } from './types';

export type PendingMarks = ReadonlyMap<string, boolean>;

export const createTypingMarks = () => {
  let caret: Node | null = null;
  let offset: number | undefined;

  const atCaret = (range: Range | null): boolean =>
    !!range?.collapsed && caret === range.startContainer && offset === range.startOffset;

  const state = {
    composing: false,
    rejected: false,
    unlinked: undefined as number[] | undefined,
    pending: undefined as PendingMarks | undefined,
    follow(range?: Range | null, marks?: PendingMarks): void {
      caret = range?.collapsed ? range.startContainer : null;
      offset = range?.startOffset;
      state.pending = caret ? marks : undefined;
    },
    sync(range: Range | null): void {
      if (state.pending && !atCaret(range)) state.follow();
    },
    isActive(root: HTMLElement, range: Range, spec: MarkSpec): boolean {
      return (atCaret(range) ? state.pending?.get(spec.tag) : undefined) ?? isMarkActive(root, range, spec);
    },
    toggle(root: HTMLElement, range: Range, spec: MarkSpec): void {
      state.sync(range);
      // Each undo snapshot can keep the map until the next toggle.
      state.follow(range, new Map(state.pending).set(spec.tag, !state.isActive(root, range, spec)));
    },
  };
  return state;
};
