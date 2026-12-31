import { useCallback, useMemo, useSyncExternalStore, type FocusEvent, type MouseEvent } from 'react';
import type { EditorInstance, Extension } from '../../core/types';
import { canUseToolbar, focusSelection, subscribeToolbar, toolbars, type Toolbar } from './selection';

type ButtonState = { disabled?: boolean; pressed?: boolean };
type Binding<E> = [command: string, value?: unknown] |
  [action: (editor: E) => void, state?: (editor: E) => ButtonState];

function buttonState<E extends EditorInstance>(
  editor: E, [command, value]: Binding<E>, owner?: Extension, inEditor?: boolean,
): ButtonState {
  const enabled = canUseToolbar(editor);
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
    if (saved && toolbar?.focused && selection === toolbar.selection && canUseToolbar(editor)) {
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

/** Bind a named command or a custom action to a native toolbar button. */
export function useToolbarButton<E extends EditorInstance>(editor: E, ...binding: Binding<E>) {
  const listen = useCallback((listener: () => void) => subscribeToolbar(editor, listener), [editor]);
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
      // Focus can move to a button before the browser dispatches selectionchange.
      const selection = event.relatedTarget === editor.el ? editor.getSelection() : null;
      if (selection) toolbar.selection = selection;
      toolbar.inEditor = !!selection;
      toolbar.focused = event.currentTarget;
      toolbar.listeners.forEach(notify => notify());
      toolbar.inEditor = false;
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
      if (!canUseToolbar(editor)) return;
      const root = editor.el!;
      if (root !== document.activeElement && !focusSelection(editor, root)) return;
      if (snapshot().disabled) return;
      const [command, value] = binding;
      if (typeof command === 'string') editor.execute(command, value);
      else if (editor.getSelection()) command(editor);
    },
  };
}
