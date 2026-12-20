import type { SelectionPath } from './selection';

type HistoryEntry = {
  /** Raw HTML of each top-level block. Unchanged blocks share their string with the previous entry. */
  blocks: string[];
  before: SelectionPath | null;
  after: SelectionPath | null;
};

type Restore = (blocks: string[], selection: SelectionPath | null) => void;

const GROUP_INTERVAL = 300;

export const createHistory = (limit: number) => {
  const undoStack: HistoryEntry[] = [];
  const redoStack: HistoryEntry[] = [];
  let current: HistoryEntry = { blocks: [], before: null, after: null };
  let typingUntil = 0;

  return {
    finishTyping(): void {
      typingUntil = 0;
    },

    reset(blocks: string[]): void {
      typingUntil = 0;
      undoStack.length = redoStack.length = 0;
      current = { blocks, before: null, after: null };
    },

    record(entry: HistoryEntry, isTyping: boolean): void {
      const now = performance.now();
      if (isTyping && now < typingUntil) {
        entry.before = current.before;
      } else {
        undoStack.push(current);
        if (undoStack.length > limit) undoStack.shift();
        redoStack.length = 0;
      }
      current = entry;
      typingUntil = isTyping ? now + GROUP_INTERVAL : 0;
    },

    step(undo: boolean, restore: Restore): boolean {
      typingUntil = 0;
      const from = undo ? undoStack : redoStack;
      const next = from[from.length - 1];
      if (!next) return false;

      restore(next.blocks, undo ? current.before : next.after);
      from.pop();
      (undo ? redoStack : undoStack).push(current);
      current = next;
      return true;
    },

    canStep: (undo: boolean): boolean => (undo ? undoStack : redoStack).length > 0,
  };
};
