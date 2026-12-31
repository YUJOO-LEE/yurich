import type { EditorInstance, EditorSelection } from '../../core/types';

export const canUseToolbar = (editor: EditorInstance) => editor.isEditable && editor.el?.isConnected;

export type Toolbar = {
  selection: EditorSelection | HTMLInputElement | null;
  inEditor: boolean;
  focused?: HTMLButtonElement;
  listeners: Set<() => void>;
  unsubscribe: () => void;
};
export const toolbars = new WeakMap<EditorInstance, Toolbar>();

function multipleRanges(root: HTMLElement) {
  const selection = getSelection();
  if (selection && selection.rangeCount > 1 && root.contains(selection.anchorNode)) return selection;
}

function trackSelection(editor: EditorInstance) {
  const toolbar: Toolbar = {
    selection: null,
    inEditor: false,
    listeners: new Set(),
    unsubscribe: editor.subscribe(update),
  };
  function update() {
    // A browser can clear the range before blur. Remember the last valid selection.
    const active = document.activeElement;
    let selection: Toolbar['selection'] = null;
    if (editor.el === active) selection = editor.getSelection();
    else if (active instanceof HTMLInputElement && active.type === 'checkbox' && editor.el?.contains(active)) {
      selection = active;
    }
    toolbar.inEditor = !!selection;
    if (selection) toolbar.selection = selection;
    else if (toolbar.selection) {
      const valid = toolbar.selection instanceof HTMLInputElement
        ? editor.el?.contains(toolbar.selection) : editor.hasSelection(toolbar.selection);
      if (!valid || multipleRanges(editor.el!)) toolbar.selection = null;
    }
    toolbar.listeners.forEach(notify => notify());
  }
  toolbars.set(editor, toolbar);
  update();
  return toolbar;
}

export function subscribeToolbar(editor: EditorInstance, listener: () => void) {
  const toolbar = toolbars.get(editor) ?? trackSelection(editor);
  toolbar.listeners.add(listener);
  return () => {
    toolbar.listeners.delete(listener);
    if (toolbar.listeners.size) return;
    toolbar.unsubscribe();
    toolbars.delete(editor);
  };
}

export function focusSelection(editor: EditorInstance, root: HTMLElement) {
  const revision = editor.revision;
  const saved = toolbars.get(editor)?.selection;
  // Firefox keeps one range per selected cell until focus returns to the editor.
  const selection = multipleRanges(root);
  const ranges = selection && Array.from({ length: selection.rangeCount }, (_, i) => selection.getRangeAt(i));
  editor.focus();
  if (root !== document.activeElement || !canUseToolbar(editor)) return false;
  // Reading the selection flushes edits made by a focus listener.
  if (!ranges && saved && !(saved instanceof HTMLInputElement)) {
    return editor.restoreSelection(saved) && editor.revision === revision;
  }
  const current = editor.getSelection();
  if (editor.revision !== revision) return false;
  if (selection && ranges) {
    selection.removeAllRanges();
    for (const range of ranges) selection.addRange(range);
  } else if (saved instanceof HTMLInputElement) {
    if (!root.contains(saved)) return false;
    // A task checkbox has focus without a text range. Resume just after it.
    getSelection()?.collapse(saved.parentNode, 1);
  } else return !!current;
  return true;
}
