import { useCallback, useMemo, useSyncExternalStore, type FocusEvent, type MouseEvent } from 'react';
import type { EditorInstance, EditorSelection, Extension } from './core/types';

type ButtonState = { disabled?: boolean; pressed?: boolean };
type Binding<E> = [command: string, value?: unknown] |
  [action: (editor: E) => void, state?: (editor: E) => ButtonState];

const available = (editor: EditorInstance) => editor.isEditable && editor.el?.isConnected;

type Toolbar = {
  selection: EditorSelection | HTMLInputElement | null;
  inEditor: boolean;
  focused?: HTMLButtonElement;
  listeners: Set<() => void>;
  unsubscribe: () => void;
};
const toolbars = new WeakMap<EditorInstance, Toolbar>();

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

function subscribe(editor: EditorInstance, listener: () => void) {
  const toolbar = toolbars.get(editor) ?? trackSelection(editor);
  toolbar.listeners.add(listener);
  return () => {
    toolbar.listeners.delete(listener);
    if (toolbar.listeners.size) return;
    toolbar.unsubscribe();
    toolbars.delete(editor);
  };
}

function buttonState<E extends EditorInstance>(
  editor: E, [command, value]: Binding<E>, owner?: Extension, inEditor?: boolean,
): ButtonState {
  const enabled = available(editor);
  if (typeof command !== 'string') {
    if (!enabled) return { disabled: true };
    return typeof value === 'function' ? value(editor) : {};
  }
  if (!owner && command === 'clearFormatting') return { disabled: !enabled || editor.getSelection()?.collapsed !== false };
  if (!owner) return { disabled: true, pressed: false };
  if (owner.buttonState) return owner.buttonState(enabled ? editor : null, command, value);
  if (owner.name === 'link' && (command === 'setLink' || command === 'removeLink')) {
    return { disabled: !enabled || (command === 'removeLink' && !editor.isActive(command)) };
  }
  const pressed = owner.isActive && !!enabled && (inEditor
    ? owner.isActive(editor, command, value) : editor.isActive(command, value));
  return { disabled: !enabled, pressed };
}

const sameState = (a: ButtonState | undefined, b: ButtonState) =>
  a && a.disabled === b.disabled && a.pressed === b.pressed;

function createReader<E extends EditorInstance>(editor: E) {
  let previous: ButtonState;
  let extensions: Extension[];
  let command: string | undefined;
  let owner: Extension | undefined;
  let saved: ButtonState | undefined;
  let selection: Toolbar['selection'];
  let value: unknown;

  return (binding: Binding<E>) => {
    const name = typeof binding[0] === 'string' ? binding[0] : undefined;
    if (extensions !== editor.extensions || name !== command) {
      extensions = editor.extensions;
      const next = name ? extensions.find(ext =>
        ext.commands && Object.hasOwnProperty.call(ext.commands, name) && ext.commands[name]) : undefined;
      if (next !== owner || name !== command) saved = undefined;
      command = name;
      owner = next;
    }
    const toolbar = toolbars.get(editor);
    if (saved && toolbar?.focused && selection === toolbar.selection && available(editor)) {
      if (owner?.image || value === binding[1]) return saved;
      // An inline selector may be recreated while the browser has hidden the selection.
      if (!name && typeof value === 'function' && typeof binding[1] === 'function' &&
          sameState(value(editor), binding[1](editor))) return saved;
    }
    const next = buttonState(editor, binding, owner, toolbar?.inEditor);
    if (!sameState(previous, next)) previous = next;
    if (toolbar?.inEditor) {
      selection = toolbar.selection;
      saved = previous;
      value = binding[1];
    }
    return previous;
  };
}

function focusSelection(editor: EditorInstance, root: HTMLElement) {
  const revision = editor.revision;
  const saved = toolbars.get(editor)?.selection;
  // Firefox keeps one range per selected cell until focus returns to the editor.
  const selection = multipleRanges(root);
  const ranges = selection && Array.from({ length: selection.rangeCount }, (_, i) => selection.getRangeAt(i));
  editor.focus();
  if (root !== document.activeElement || !available(editor)) return false;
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

/** Bind a named command or a custom action to a native toolbar button. */
export function useToolbarButton<E extends EditorInstance>(editor: E, ...binding: Binding<E>) {
  const listen = useCallback((listener: () => void) => subscribe(editor, listener), [editor]);
  const read = useMemo(() => createReader(editor), [editor]);
  const snapshot = () => read(binding);
  const state = useSyncExternalStore(listen, snapshot, snapshot);

  return {
    type: 'button' as const,
    disabled: !!state.disabled,
    'aria-pressed': state.pressed,
    onFocus(event: FocusEvent<HTMLButtonElement>) {
      const toolbar = toolbars.get(editor);
      if (!toolbar) return;
      toolbar.inEditor = false;
      toolbar.focused = event.currentTarget;
      toolbar.listeners.forEach(notify => notify());
    },
    onBlur() {
      const toolbar = toolbars.get(editor);
      if (!toolbar) return;
      toolbar.focused = undefined;
      // WebKit runs microtasks between the old button's blur and the next button's focus.
      requestAnimationFrame(() => {
        if (!toolbar.focused) toolbar.listeners.forEach(notify => notify());
      });
    },
    onMouseDown: (event: MouseEvent<HTMLButtonElement>) => event.preventDefault(),
    onClick() {
      if (!available(editor)) return;
      const root = editor.el!;
      if (root !== document.activeElement && !focusSelection(editor, root)) return;
      if (snapshot().disabled) return;
      const [command, value] = binding;
      if (typeof command === 'string') editor.execute(command, value);
      else if (editor.getSelection()) command(editor);
    },
  };
}
