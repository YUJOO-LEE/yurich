import { prepareBackspaceLift } from './blocks';
import { lookup } from './commands';
import { parseKeyEvent } from './keymap';
import type { Schema } from './schema';
import { getRange } from './selection';
import type { EditorInstance } from './types';
import type { createTypingMarks } from './typing-marks';

export const bindEditorEvents = (
  root: HTMLElement,
  editor: EditorInstance,
  schema: () => Schema,
  typing: ReturnType<typeof createTypingMarks>,
  flushTyping: (followCaret?: boolean) => void,
): void => {
  root.addEventListener('keydown', event => {
    if (!editor.isEditable || event.isComposing) return;

    const mod = event.metaKey || event.ctrlKey;
    const key = event.key.toLowerCase();
    if (mod && (key === 'z' || key === 'y')) {
      event.preventDefault();
      if (key === 'z' && !event.shiftKey) editor.history.undo();
      else editor.history.redo();
      return;
    }

    const command = lookup(editor.extensions, 'keyboardShortcuts', parseKeyEvent(event));
    if (command) {
      event.preventDefault();
      editor.execute(command);
    }
  });

  root.addEventListener('beforeinput', event => {
    if (!editor.isEditable || typing.composing || event.isComposing) return;
    typing.sync(getRange(root));
    if (event.inputType !== 'deleteContentBackward' || !event.cancelable || event.defaultPrevented) return;
    flushTyping();
    const range = getRange(root);
    if (!range) return;
    const lift = prepareBackspaceLift(root, range, schema());
    if (!lift) return;
    const start = range.startContainer;
    event.preventDefault();
    editor.change(() => {
      const line = lift();
      if (line) getSelection()?.collapse(line.contains(start) ? start : line, 0);
    });
  });

  root.addEventListener('input', event => {
    if (!(event instanceof InputEvent) || typing.composing || event.isComposing) return;
    if (event.inputType === 'insertText' && typing.applyToInput(root, event.data ?? '')) flushTyping(true);
  });

  root.addEventListener('paste', event => {
    event.preventDefault();
    const html = event.clipboardData?.getData('text/html');
    if (html) editor.insertHTML(html);
    else {
      const text = event.clipboardData?.getData('text/plain');
      if (text) editor.insertText(text);
    }
  });

  // Dropped content would bypass the sanitizer.
  root.addEventListener('drop', event => event.preventDefault());
  root.addEventListener('compositionstart', () => {
    if (!editor.isEditable) return;
    typing.sync(getRange(root));
    typing.composing = true;
  });
  root.addEventListener('compositionend', event => {
    if (!typing.composing) return;
    typing.composing = false;
    flushTyping(typing.applyToInput(root, event.data));
  });
};
