import type { SelectionPath } from './selection';

type HistoryEntry = {
  /** Raw HTML of each top-level block. Unchanged blocks share their string with the previous entry. */
  blocks: string[];
  before: SelectionPath | null;
  after: SelectionPath | null;
};

type HistoryTarget = { blocks: string[]; selection: SelectionPath | null };

const GROUP_INTERVAL = 300;

export const createHistory = (limit: number) => {
  let undoStack: HistoryEntry[] = [];
  let redoStack: HistoryEntry[] = [];
  let current: HistoryEntry = { blocks: [], before: null, after: null };
  let pending: HistoryEntry | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const cancelTimer = (): void => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };

  const commit = (): void => {
    cancelTimer();
    if (!pending) return;

    undoStack.push(current);
    if (undoStack.length > limit) undoStack.shift();
    current = pending;
    pending = null;
    redoStack = [];
  };

  const step = (direction: 'undo' | 'redo', restore: (blocks: string[]) => void): HistoryTarget | null => {
    commit();
    const undoing = direction === 'undo';
    const from = undoing ? undoStack : redoStack;
    const to = undoing ? redoStack : undoStack;
    const next = from[from.length - 1];
    if (!next) return null;

    const previous = current;
    restore(next.blocks);
    from.pop();
    to.push(previous);
    current = next;
    return { blocks: next.blocks, selection: undoing ? previous.before : next.after };
  };

  return {
    finishTyping: commit,

    reset(blocks: string[]): void {
      cancelTimer();
      undoStack = [];
      redoStack = [];
      pending = null;
      current = { blocks, before: null, after: null };
    },

    record(entry: HistoryEntry, isTyping: boolean): void {
      // Only typing is grouped into one undo step; a command or a paste is a step of its own
      if (!isTyping) {
        commit();
        pending = entry;
        commit();
        return;
      }
      pending = pending ? { ...entry, before: pending.before } : entry;
      cancelTimer();
      timer = setTimeout(commit, GROUP_INTERVAL);
    },

    undo: (restore: (blocks: string[]) => void) => step('undo', restore),
    redo: (restore: (blocks: string[]) => void) => step('redo', restore),

    canUndo: (): boolean => undoStack.length > 0 || pending !== null,
    canRedo: (): boolean => redoStack.length > 0 && pending === null,

    cancelTimer,
  };
};
