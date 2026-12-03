import { prepareBackspaceLift } from './blocks';
import { insertHTML, insertText } from './clipboard';
import { parseKeyEvent, resolveShortcut } from './keymap';
import { sanitizeHTML } from './sanitize';
import type { Schema } from './schema';
import { getRange } from './selection';
import type { EditorInstance } from './types';

type InputState = {
  readonly schema: Schema;
  readonly composing: boolean;
  setComposing(value: boolean): void;
  flushTyping(): void;
};

export const bindEditorEvents = (root: HTMLElement, editor: EditorInstance, state: InputState): void => {
  root.addEventListener('keydown', event => {
    if (event.isComposing) return;

    const mod = event.metaKey || event.ctrlKey;
    const key = event.key.toLowerCase();
    if (mod && (key === 'z' || key === 'y')) {
      event.preventDefault();
      if (key === 'z' && !event.shiftKey) editor.history.undo();
      else editor.history.redo();
      return;
    }

    const command = resolveShortcut(editor.extensions, parseKeyEvent(event));
    if (command) {
      event.preventDefault();
      editor.execute(command);
    }
  });

  root.addEventListener('beforeinput', event => {
    if (event.inputType !== 'deleteContentBackward' || !event.cancelable || event.defaultPrevented) return;
    if (state.composing || event.isComposing) return;
    state.flushTyping();
    const range = getRange(root);
    if (!range) return;
    const lift = prepareBackspaceLift(root, range, state.schema);
    if (!lift) return;
    const start = range.startContainer;
    event.preventDefault();
    editor.change(() => {
      const line = lift();
      if (line) window.getSelection()?.collapse(line.contains(start) ? start : line, 0);
    });
  });

  root.addEventListener('paste', event => {
    event.preventDefault();
    const html = event.clipboardData?.getData('text/html');
    const text = event.clipboardData?.getData('text/plain');
    editor.change(() => {
      const range = getRange(root);
      if (!range) return;
      if (html) {
        const schema = state.schema;
        insertHTML(root, range, sanitizeHTML(html, schema), schema);
      } else if (text) {
        insertText(root, range, text);
      }
    });
  });

  // Dropped content would bypass the sanitizer.
  root.addEventListener('drop', event => event.preventDefault());
  root.addEventListener('compositionstart', () => state.setComposing(true));
  root.addEventListener('compositionend', () => {
    state.setComposing(false);
    state.flushTyping();
  });
};
