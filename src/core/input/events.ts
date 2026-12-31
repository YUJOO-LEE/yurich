import { enclosingFormat, liftBlock } from '../formatting/blocks';
import { address, selectedFormats, typedLink } from './auto-link';
import { pasteContent } from './clipboard';
import type { ReadContext } from '../html/sanitize';
import { selectedText } from '../document/serialize';
import { measureCharacters } from '../document/count';
import { formatTypedText } from '../formatting/marks';
import { lookup } from '../commands';
import { applyInputRule } from './rules';
import { canonicalSpec, type Schema } from '../document/schema';
import { getRange } from '../dom/selection';
import type { EditorInstance, EditorOptions, ExtensionInput } from '../types';

export type PendingMarks = ReadonlyMap<string, boolean>;

export type TypingMarks = ExtensionInput & {
  rejected?: boolean;
  unlinked?: number[];
  pending?: PendingMarks;
  sync(range: Range | null): void;
};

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

    if ((event.metaKey || event.ctrlKey) && /^[yz]$/i.test(event.key)) {
      event.preventDefault();
      if (event.shiftKey || /y/i.test(event.key)) editor.history.redo();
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
    const range = schema.table?.inputRange(root) ?? getRange(root, undefined, true);
    typing.sync(range);
    typing.rejected = false;
    return range;
  };

  typing.liftBlock = liftBlock.bind(null, editor, schema);

  root.addEventListener('beforeinput', event => {
    if (event.defaultPrevented || !canInput(event)) return;
    const current = startInput();
    if (!current) return;
    const limit = options.maxLength;
    // A second space can replace collapsed trailing whitespace with NBSP without advancing the caret.
    if (limit != null && event.data === ' ' && current.collapsed &&
        current.startContainer.nodeValue?.[current.startOffset - 1] === ' ' &&
        editor.getCharacterCount() >= limit) return event.preventDefault();
    onEnter = undefined;
    if (event.inputType === 'insertParagraph' || event.inputType === 'insertLineBreak') {
      if (event.cancelable && enclosingFormat(current.commonAncestorContainer, root, ['pre'])) {
        event.preventDefault();
        return editor.insertText('\n');
      }
      onEnter = linkAt(current, false);
    }
    if (event.cancelable && event.inputType === 'deleteContentBackward') typing.liftBlock!(event, current);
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
    if (typing.rejected || !trigger) return;
    const range = getRange(root);
    if (!range?.collapsed) return;
    if (range.startOffset > 4 && !text.endsWith('*')) {
      const convert = linkAt(range, true);
      if (convert) editor.change(convert);
    } else if (options.inputRules !== false) applyInputRule(root, editor, schema, typing, text, range);
  };

  const afterInput = () => {
    typing.unlinked = undefined;
    if (onEnter) {
      flushTyping();
      if (!typing.rejected) editor.change(onEnter);
      onEnter = undefined;
    }
  };
  typing.afterInput = afterInput;

  root.addEventListener('input', event => {
    if (!(event instanceof InputEvent) || !canInput(event)) return;
    if (event.inputType === 'insertText') finishInput(event.data ?? '');
    afterInput();
  });

  root.addEventListener('paste', event => {
    event.preventDefault();
    const data = event.clipboardData;
    if (!data) return;
    editor.change(() => {
      const range = startInput();
      const html = data.getData('text/html');
      if (!range) return;
      const context: ReadContext = { html, range };
      if (schema.image?.paste(editor, data, context)) return;
      const text = data.getData('text/plain');
      let link = linkSpec();
      if (link && selectedFormats(root, range).length) link = undefined;
      if (link && !range.collapsed && !range.cells && !/<img\b/i.test(html)) {
        const token = text.trim();
        const href = !/\s/.test(token) && address(token);
        if (href) return editor.setMark('a', { href });
      }
      let available = options.maxLength;
      if (available != null) {
        const selected = measureCharacters(selectedText(range, schema));
        available += selected - editor.getCharacterCount();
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
