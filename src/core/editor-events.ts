import { prepareBackspaceLift } from './blocks';
import { insertFragment, insertText } from './clipboard';
import { resolveShortcut } from './commands';
import { parseKeyEvent } from './keymap';
import { parseHTML } from './sanitize';
import type { Schema } from './schema';
import { getRange } from './selection';
import type { EditorInstance } from './types';

type InputState = {
  readonly schema: Schema;
  readonly composing: boolean;
  prepareTyping(): void;
  formatTyping(text: string): void;
  flushTyping(): void;
  beginComposition(): void;
  endComposition(text: string): void;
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
    if (state.composing || event.isComposing) return;
    state.prepareTyping();
    if (event.inputType !== 'deleteContentBackward' || !event.cancelable || event.defaultPrevented) return;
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

  root.addEventListener('input', event => {
    if (!(event instanceof InputEvent) || state.composing || event.isComposing) return;
    if (event.inputType === 'insertText') {
      state.formatTyping(event.data ?? '');
    }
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
        insertFragment(root, range, parseHTML(html, schema), schema);
      } else if (text) {
        insertText(root, range, text);
      }
    });
  });

  // Dropped content would bypass the sanitizer.
  root.addEventListener('drop', event => event.preventDefault());
  root.addEventListener('compositionstart', () => state.beginComposition());
  root.addEventListener('compositionend', event => state.endComposition(event.data));
};
