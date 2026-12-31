import { prepareBackspaceLift } from './blocks';
import { address, selectedFormats, typedLink } from './auto-link';
import { pasteContent } from './clipboard';
import type { ReadContext } from './sanitize';
import { selectedText } from './serialize';
import { measureCharacters } from './count';
import { formatTypedText } from './marks';
import { lookup } from './commands';
import { applyInputRule } from './input-rules';
import { canonicalSpec, type Schema } from './schema';
import { getRange } from './selection';
import type { EditorInstance, EditorOptions } from './types';
import type { TypingMarks } from './typing-marks';

const parseKeyEvent = (e: KeyboardEvent, isMac: boolean): string => {
  let shortcut = (isMac ? e.metaKey : e.ctrlKey) ? 'Mod+' : '';
  if (e.shiftKey) shortcut += 'Shift+';
  if (e.altKey) shortcut += 'Alt+';
  if (/^(Control|Shift|Alt|Meta)$/.test(e.key)) return shortcut.slice(0, -1);
  return shortcut + (e.key.length === 1 ? e.key.toUpperCase() : e.key);
};

export const bindEditorEvents = (
  root: HTMLElement,
  editor: EditorInstance,
  schema: Schema,
  options: Pick<EditorOptions, 'autoLink' | 'inputRules' | 'maxLength'>,
  typing: TypingMarks,
  flushTyping: () => void,
  canInput: (event?: InputEvent | KeyboardEvent) => boolean,
): void => {
  const linkSpec = () => {
    const spec = canonicalSpec(schema.marks, 'a');
    return spec?.type === 'link' && options.autoLink !== false ? spec : undefined;
  };
  const linkAt = (range: Range, space: boolean) => {
    const link = linkSpec();
    if (link) return typedLink(root, range, link, space, typing.unlinked);
  };
  const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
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

    const command = lookup(editor.extensions, parseKeyEvent(event, isMac), 'keyboardShortcuts');
    if (command) {
      event.preventDefault();
      editor.execute(command);
    }
  });

  const startInput = () => {
    const range = getRange(root, undefined, true);
    typing.sync(range);
    typing.rejected = false;
    return range;
  };

  root.addEventListener('beforeinput', event => {
    if (!canInput(event)) return;
    const current = startInput();
    if (!current) return;
    const limit = options.maxLength;
    // A second space can replace collapsed trailing whitespace with NBSP without advancing the caret.
    if (limit != null && event.data === ' ' && current.collapsed &&
        current.startContainer.nodeValue?.[current.startOffset - 1] === ' ' &&
        editor.getCharacterCount() >= limit) return event.preventDefault();
    onEnter = /^insert(Paragraph|LineBreak)$/.test(event.inputType) ? linkAt(current, false) : undefined;
    if (event.inputType !== 'deleteContentBackward' || !event.cancelable || event.defaultPrevented) return;
    const lift = prepareBackspaceLift(root, current, schema);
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
      if (caret) formatTypedText(root, caret, text, pending, schema);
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
    if (!text.endsWith('*') && range.startOffset > 4) {
      const convert = linkAt(range, true);
      if (convert) editor.change(convert);
    } else if (options.inputRules !== false) applyInputRule(root, editor, schema, typing, text, range);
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
    editor.change(() => {
      const range = startInput();
      const html = data.getData('text/html');
      const context: ReadContext = { html };
      if (!range || schema.image?.paste(editor, data, context)) return;
      const text = data.getData('text/plain');
      let link = linkSpec();
      if (link && selectedFormats(root, range).length) link = undefined;
      if (link && !range.collapsed && !/<img\b/i.test(html)) {
        const token = text.trim();
        const href = !/\s/.test(token) && address(token);
        if (href) return editor.setMark('a', { href });
      }
      const limit = options.maxLength;
      let available;
      if (limit != null) {
        const selected = measureCharacters(selectedText(range, schema));
        available = limit - editor.getCharacterCount() + selected;
        if (available < 0) available = selected - 1;
      }
      formatInput(pasteContent(root, range, schema, html, text, link, available, context));
      context.finish?.();
    });
  });

  root.addEventListener('drop', event => event.preventDefault());
  root.addEventListener('compositionstart', () => {
    if (!canInput()) return;
    startInput();
    typing.composing = true;
  });
  root.addEventListener('compositionend', event => {
    if (!typing.composing) return;
    typing.composing = false;
    finishInput(event.data, true);
  });
};
