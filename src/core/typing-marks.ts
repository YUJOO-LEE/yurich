import { isMarkActive } from './marks';
import type { ResolvedMark } from './schema';

export type PendingMarks = ReadonlyMap<string, boolean>;

export type TypingMarks = {
  composing?: boolean;
  rejected?: boolean;
  unlinked?: number[];
  pending?: PendingMarks;
  follow(range?: Range | null, marks?: PendingMarks): void;
  sync(range: Range | null): void;
  isActive(root: HTMLElement, range: Range, spec: ResolvedMark): boolean;
  toggle(root: HTMLElement, range: Range, spec: ResolvedMark): void;
};

export const createTypingMarks = () => {
  let caret: Node | null = null;
  let offset: number | undefined;

  const atCaret = (range: Range | null): boolean =>
    !!range?.collapsed && caret === range.startContainer && offset === range.startOffset;

  const state: TypingMarks = {
    follow(range, marks) {
      caret = range?.collapsed ? range.startContainer : null;
      offset = range?.startOffset;
      state.pending = caret ? marks : undefined;
    },
    sync(range) {
      if (state.pending && !atCaret(range)) state.follow();
    },
    isActive(root, range, spec) {
      return (atCaret(range) ? state.pending?.get(spec.tag) : undefined) ?? isMarkActive(root, range, spec);
    },
    toggle(root, range, spec) {
      state.sync(range);
      // Each undo snapshot can keep the map until the next toggle.
      state.follow(range, new Map(state.pending).set(spec.tag, !state.isActive(root, range, spec)));
    },
  };
  return state;
};
