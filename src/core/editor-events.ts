import { prepareBackspaceLift } from './blocks';
import { address, selectedFormats, typedLink } from './auto-link';
import { pasteContent } from './clipboard';
import { measureCharacters } from './count';
import { formatTypedText } from './marks';
import { lookup } from './commands';
import { applyInputRule } from './input-rules';
import { parseKeyEvent } from './keymap';
import { canonicalSpec, type Schema } from './schema';
import { getRange } from './selection';
import type { EditorInstance, EditorOptions } from './types';
import type { createTypingMarks } from './typing-marks';

export const bindEditorEvents = (
  root: HTMLElement,
  editor: EditorInstance,
  schema: () => Schema,
  options: () => EditorOptions,
  typing: ReturnType<typeof createTypingMarks>,
  flushTyping: () => void,
): void => {
  const linkSpec = () => {
    const spec = canonicalSpec(schema().marks, 'a');
    return spec?.type === 'link' && options().autoLink !== false ? spec : undefined;
  };
  const linkAt = (range: Range, space: boolean) => {
    const link = linkSpec();
    return link && typedLink(root, range, link, space, typing.unlinked);
  };
  const canInput = (event: InputEvent | KeyboardEvent) => editor.isEditable && !typing.composing && !event.isComposing;
  let onEnter: (() => void) | undefined;
  root.addEventListener('keydown', event => {
    if (!canInput(event)) return;

    const key = event.key.toLowerCase();
    if ((event.metaKey || event.ctrlKey) && (key === 'z' || key === 'y')) {
      event.preventDefault();
      if (event.shiftKey || key === 'y') editor.history.redo();
      else editor.history.undo();
      return;
    }

    const command = lookup(editor.extensions, 'keyboardShortcuts', parseKeyEvent(event));
    if (command) {
      event.preventDefault();
      editor.execute(command);
    }
  });

  const startInput = () => {
    const range = getRange(root);
    typing.sync(range);
    typing.rejected = false;
    return range;
  };

  root.addEventListener('beforeinput', event => {
    if (!canInput(event)) return;
    const current = startInput();
    if (!current) return;
    const limit = options().maxLength;
    // A second space can replace collapsed trailing whitespace with NBSP without advancing the caret.
    if (limit != null && event.data === ' ' && current.collapsed &&
        current.startContainer.nodeValue?.[current.startOffset - 1] === ' ' &&
        editor.getCharacterCount() >= limit) return event.preventDefault();
    onEnter = /^insert(Paragraph|LineBreak)$/.test(event.inputType) ? linkAt(current, false) : undefined;
    if (event.inputType !== 'deleteContentBackward' || !event.cancelable || event.defaultPrevented) return;
    const lift = prepareBackspaceLift(root, current, schema());
    if (!lift) return;
    const start = current.startContainer;
    event.preventDefault();
    editor.change(() => {
      const line = lift();
      if (line) getSelection()?.collapse(line.contains(start) ? start : line, 0);
    });
  });

  const formatInput = (text?: string) => {
    const pending = typing.pending;
    if (pending && text) {
      const caret = getRange(root);
      if (caret) formatTypedText(root, caret, text, pending, schema());
    }
  };

  const finishInput = (text: string, committed = false): void => {
    // MutationObserver may have already restored the previous document before input fires.
    if (typing.rejected) return;
    formatInput(text);
    const trigger = /[ *\u00a0]$/.test(text);
    // Record the literal input before a separate, undoable shortcut. Stop if it was rejected.
    if (committed || typing.pending || trigger) flushTyping();
    if (!trigger || typing.rejected) return;
    const range = getRange(root);
    if (!range?.collapsed) return;
    if (!text.endsWith('*') && range.startOffset > 3) {
      const convert = linkAt(range, true);
      if (convert) editor.change(convert);
    } else if (options().inputRules !== false) applyInputRule(root, editor, schema(), typing, text, range);
  };

  root.addEventListener('input', event => {
    if (!(event instanceof InputEvent) || !canInput(event)) return;
    if (event.inputType === 'insertText') finishInput(event.data ?? '');
    typing.unlinked = undefined;
    if (onEnter) {
      flushTyping();
      if (!typing.rejected) editor.change(onEnter);
      onEnter = undefined;
    }
  });

  root.addEventListener('paste', event => {
    event.preventDefault();
    const data = event.clipboardData;
    if (!data) return;
    const html = data.getData('text/html');
    const text = data.getData('text/plain');
    editor.change(() => {
      const range = startInput();
      if (!range) return;
      const spec = linkSpec();
      const link = spec && !selectedFormats(root, range).length ? spec : undefined;
      if (link && !range.collapsed) {
        const token = text.trim();
        const href = !/\s/.test(token) && address(token);
        if (href) return editor.setMark('a', { href });
      }
      const limit = options().maxLength;
      let available;
      if (limit != null) {
        const selected = measureCharacters(editor.getSelectedText());
        available = limit - editor.getCharacterCount() + selected;
        if (available < 0) available = selected - 1;
      }
      formatInput(pasteContent(root, range, schema(), html, text, link, available));
    });
  });

  // Dropped content would bypass the sanitizer.
  root.addEventListener('drop', event => event.preventDefault());
  root.addEventListener('compositionstart', () => {
    if (!editor.isEditable) return;
    startInput();
    typing.composing = true;
  });
  root.addEventListener('compositionend', event => {
    if (!typing.composing) return;
    typing.composing = false;
    finishInput(event.data, true);
  });
};
