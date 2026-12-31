import { useEffect, useSyncExternalStore, type MouseEvent } from 'react';
import type { EditorInstance, EditorSelection } from './core/types';

const available = (editor: EditorInstance) => editor.isEditable && editor.el?.isConnected;

type Toolbar = { buttons: number; selection: EditorSelection | null; unsubscribe: () => void };
const toolbars = new WeakMap<EditorInstance, Toolbar>();

// WebKit drops the range before blur. Keep one snapshot per editor, shared by all buttons.
function trackSelection(editor: EditorInstance) {
  const save = () => {
    if (editor.el === document.activeElement) toolbar.selection = editor.getSelection();
  };
  const toolbar = toolbars.get(editor) ?? { buttons: 0, selection: null, unsubscribe: editor.subscribe(save) };
  if (toolbar.buttons === 0) {
    toolbars.set(editor, toolbar);
    save();
  }
  toolbar.buttons++;
  return () => {
    if (--toolbar.buttons) return;
    toolbar.unsubscribe();
    toolbars.delete(editor);
  };
}

/** Bind a format toggle or a custom action to a native toolbar button. */
export function useToolbarButton(
  editor: EditorInstance,
  command: string | ((editor: EditorInstance) => void),
  value?: unknown,
) {
  useEffect(() => trackSelection(editor), [editor]);

  const read = () => {
    if (!available(editor)) return null;
    return typeof command === 'string' ? editor.isActive(command, value) : undefined;
  };
  const pressed = useSyncExternalStore(editor.subscribe, read, read);

  return {
    type: 'button' as const,
    disabled: pressed === null,
    'aria-pressed': typeof command === 'string' ? !!pressed : undefined,
    onMouseDown: (event: MouseEvent<HTMLButtonElement>) => event.preventDefault(),
    onClick() {
      if (!available(editor)) return;
      const saved = toolbars.get(editor)?.selection;
      if (editor.el !== document.activeElement && (!saved || !editor.restoreSelection(saved))) editor.focus();
      // A focus handler can lock or unmount the field.
      if (!available(editor)) return;
      if (typeof command === 'string') editor.execute(command, value);
      else command(editor);
    },
  };
}
