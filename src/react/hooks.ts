import { useMemo, useSyncExternalStore } from 'react';
import type { EditorInstance } from '../core/types';

// Object snapshots must stay stable within each revision of a single editor.
const createSnapshotReader = <T>(editor: EditorInstance, selector: (editor: EditorInstance) => T) => {
  let revision: number;
  let value: T;
  return () => {
    if (revision !== editor.revision) {
      value = selector(editor);
      revision = editor.revision;
    }
    return value;
  };
};

export const useEditorState = <T>(
  editor: EditorInstance,
  selector: (editor: EditorInstance) => T,
): T => {
  const getSnapshot = useMemo(() => createSnapshotReader(editor, selector), [editor, selector]);
  return useSyncExternalStore(editor.subscribe, getSnapshot, getSnapshot);
};

export const useIsActive = (
  editor: EditorInstance,
  commandOrName: string,
  value?: unknown,
): boolean => useEditorState(editor, e => e.isActive(commandOrName, value));

export const useCanUndo = (editor: EditorInstance): boolean =>
  useEditorState(editor, e => e.history.canUndo());

export const useCanRedo = (editor: EditorInstance): boolean =>
  useEditorState(editor, e => e.history.canRedo());
