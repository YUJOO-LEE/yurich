import { useMemo, useSyncExternalStore } from 'react';
import type { EditorInstance } from '../../core/types';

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

const useSnapshot = <T>(editor: EditorInstance, read: () => T) =>
  useSyncExternalStore(editor.subscribe, read, read);

export const useEditorState = <T>(
  editor: EditorInstance,
  selector: (editor: EditorInstance) => T,
): T => {
  const getSnapshot = useMemo(() => createSnapshotReader(editor, selector), [editor, selector]);
  return useSnapshot(editor, getSnapshot);
};

export const useIsActive = (
  editor: EditorInstance,
  commandOrName: string,
  value?: unknown,
): boolean => {
  // Replacing a command can change its state without a document revision.
  return useSnapshot(editor, () => editor.isActive(commandOrName, value));
};

export const useCanUndo = (editor: EditorInstance): boolean =>
  useSnapshot(editor, editor.history.canUndo);

export const useCanRedo = (editor: EditorInstance): boolean =>
  useSnapshot(editor, editor.history.canRedo);
