import type {
  EditorInstance, EditorOptions, EditorSelection, MarkdownAdapter, MarkdownEditorInstance, MarkdownEditorOptions, ReplaceDocumentOptions,
} from './types';
import { canonicalSpec, createSchema, type Schema } from './document/schema';
import { getRange, restoreSelection, saveSelection, SHOW_TEXT, textOffset, type SelectionPath } from './dom/selection';
import { applyMark, clearFormatting, isMarkActive, type MarkAction } from './formatting/marks';
import { isBlockActive, selectedTargets, setBlock, setBlockStyle } from './formatting/blocks';
import { selectedFormats } from './input/auto-link';
import { createEditableDocument, type EditableDocument } from './document/editable-document';
import { bindEditorEvents, type PendingMarks, type TypingMarks } from './input/events';
import { lookup } from './commands';
import { insertInline, pasteContent, insertText } from './input/clipboard';
import { preserveNewline } from './html/sanitize';
import { selectedText } from './document/serialize';

const sameItems = <T>(a: T[], b: T[]): boolean =>
  a.length === b.length && a.every((item, index) => item === b[index]);

// Paths belong to the exact markup they were captured against, including after a schema change.
type Snapshot = [blocks: string[], selection: SelectionPath | null, blockSelector: string, pending?: PendingMarks, unlinked?: number[]];
type HistoryEntry = [before: Snapshot, after: Snapshot];

export function createEditor(options: MarkdownEditorOptions): MarkdownEditorInstance;
export function createEditor(options: EditorOptions): EditorInstance;
export function createEditor(initialOptions: EditorOptions & { markdown?: MarkdownAdapter }): EditorInstance {
  const options: Omit<EditorOptions, 'initialValue'> & { initialValue?: string | DocumentFragment } = { ...initialOptions };
  const schema = createSchema(options.extensions);
  let caret: Node | undefined;
  let offset: number | undefined;

  const pendingAt = (range: Range | null) => {
    if (range?.collapsed && caret === range.startContainer && offset === range.startOffset) {
      return typingMarks.pending;
    }
  };

  const followCaret = (range?: Range | null, marks?: PendingMarks) => {
    caret = range?.collapsed ? range.startContainer : undefined;
    typingMarks.pending = caret && marks;
    offset = range?.startOffset;
  };

  const typingMarks: TypingMarks = {
    sync(range) {
      if (typingMarks.pending && !pendingAt(range)) followCaret();
    },
  };

  let root: HTMLElement | null = null;
  let content: EditableDocument | null = null;
  let changing = false;
  let revision = 0;
  // Undefined when idle, null while a pending callback waits for IME to finish.
  let changeFrame: number | null | undefined;
  const listeners = new Set<() => void>();

  const historyLimit = options.historyLimit ?? 100;
  const history: HistoryEntry[] = [];
  let cursor = 0;
  let typingUntil = 0;
  let recordedBlocks: string[] = [];
  let recordedSelector: string;
  let recordedCount = 0;
  let lastSelection: SelectionPath | null = null;
  // Rejecting an edit can recreate the original text nodes without changing the document.
  let selections = new WeakMap<EditorSelection, SelectionPath>();

  const currentRange = (action?: (...args: never[]) => unknown) => root && (
    (action === insertText || action === pasteContent || action === selectedText ? schema.table?.inputRange(root) : null) ??
    getRange(root, undefined, changing)
  );
  const canEdit = (event?: InputEvent | KeyboardEvent) => editor.isEditable && !typingMarks.composing && !event?.isComposing;

  const scheduleChange = (): void => {
    if (changeFrame != null) return;
    changeFrame = options.onChange || options.onChangeJSON ? requestAnimationFrame(() => {
      if (typingMarks.composing) changeFrame = null;
      else {
        changeFrame = undefined;
        options.onChange?.(editor.getHTML());
        options.onChangeJSON?.(editor.getJSON());
      }
    }) : undefined;
  };

  const notify = (changed = true): void => {
    if (changed) revision++;
    listeners.forEach(listener => listener());
  };

  const updateDocument = (changed?: boolean): void => {
    if (root?.getAttribute('aria-placeholder')) {
      root.toggleAttribute('data-empty', editor.isEmpty());
    }
    if (changed) scheduleChange();
    if (changed !== undefined) notify();
  };

  const flush = (isTyping?: boolean, before?: PendingMarks, loading = false): void => {
    if (typingMarks.composing) return updateDocument();
    if (changeFrame === null) scheduleChange();
    if (!content?.normalize()) return;
    const blocks = content.blocks();
    if (options.maxLength != null) {
      const count = content.count();
      if (!loading && count > options.maxLength && count > recordedCount) {
        typingMarks.rejected = true;
        if (content.restore(blocks, recordedBlocks, recordedSelector)) {
          restoreSelection(root!, lastSelection, schema);
          followCaret(currentRange(), typingMarks.pending);
          updateDocument(false);
        }
        return;
      }
      recordedCount = count;
    }
    selections = new WeakMap();
    const pending = typingMarks.pending;
    if (pending && (isTyping || before !== pending)) followCaret(currentRange(), pending);
    const selection = saveSelection(root!);
    const changed = !sameItems(blocks, recordedBlocks);
    if (changed) {
      const GROUP_INTERVAL = 300;
      const now = performance.now();
      const after: Snapshot = [blocks, selection, schema.blockSelector, pending, typingMarks.unlinked];
      if (cursor && isTyping && now < typingUntil) {
        history[cursor - 1][1] = after;
      } else {
        history.length = cursor;
        history.push([[recordedBlocks, lastSelection, recordedSelector, isTyping ? pending : before, typingMarks.unlinked], after]);
        if (history.length > historyLimit) history.shift();
        cursor = history.length;
      }
      typingUntil = isTyping ? now + GROUP_INTERVAL : 0;
      recordedBlocks = blocks;
      recordedSelector = schema.blockSelector;
    }
    lastSelection = selection ?? lastSelection;
    updateDocument(changed);
  };

  const flushTyping = () => {
    flush(true);
    if (!typingMarks.composing) schema.resume?.();
  };

  const recordDocument = (editable: EditableDocument): void => {
    recordedBlocks = editable.blocks();
    if (options.maxLength != null) recordedCount = editable.count();
    recordedSelector = schema.blockSelector;
  };

  const restoreHistory = (undo: boolean): void => {
    if (!content || !canEdit()) return;
    flush();
    typingUntil = 0;
    const entry = history[undo ? cursor - 1 : cursor];
    if (!entry) return;
    const [blocks, selection, originalSelector, pending, unlinked] = entry[undo ? 0 : 1];
    if (!content.restore(recordedBlocks, blocks, originalSelector)) return;
    // Commit after parsing succeeds, before restoring the selection can trigger focus handlers.
    cursor += undo ? -1 : 1;
    selections = new WeakMap();
    recordDocument(content);
    typingMarks.unlinked = unlinked;
    typingMarks.pending = pending;
    restoreSelection(root!, selection, schema,
      sameItems(recordedBlocks, blocks) ? undefined : preserveNewline(blocks.join('')), originalSelector);
    followCaret(currentRange(), typingMarks.pending);
    lastSelection = saveSelection(root!);
    updateDocument(true);
  };

  let wasInside = false;
  const handleSelectionChange = (): void => {
    const range = currentRange();
    if (!typingMarks.composing) {
      typingMarks.sync(range);
      if (range) lastSelection = saveSelection(root!);
    }
    // Leaving the editor must also be reported, or toolbar buttons stay pressed
    const inside = root!.contains(getSelection()!.anchorNode);
    if (inside || wasInside) notify();
    wasInside = inside;
  };

  const resetDocumentState = (editable: EditableDocument): void => {
    editable.normalize(true);
    recordDocument(editable);
    history.length = cursor = 0;
    typingUntil = 0;
    lastSelection = null;
  };

  // Removing or replacing the editing surface can cancel IME without compositionend.
  const finishEditing = (destroy = false): void => {
    schema.image?.cancel(editor, destroy);
    typingMarks.composing = false;
    flushTyping();
    typingUntil = 0;
    if (root) lastSelection = saveSelection(root) ?? lastSelection;
  };

  const replace = (source: string | DocumentFragment, { history: keepHistory = true }: ReplaceDocumentOptions = {}): void => {
    if (!content) {
      options.initialValue = source;
      return;
    }

    content.replace(source, finishEditing);
    typingMarks.unlinked = undefined;
    selections = new WeakMap();
    followCaret();
    if (keepHistory) return flush(false, undefined, true);

    resetDocumentState(content);
    updateDocument(true);
  };

  const updateEditable = (el: HTMLElement): void => {
    el.contentEditable = String(editor.isEditable);
    el.setAttribute('aria-readonly', String(!editor.isEditable));
  };

  const createDocument = (): EditableDocument => {
    const el = document.createElement('div');
    updateEditable(el);
    el.setAttribute('role', 'textbox');
    el.setAttribute('aria-multiline', 'true');
    el.tabIndex = 0;

    const editable = createEditableDocument(el, schema, flushTyping);
    editable.replace(options.initialValue ?? '');
    resetDocumentState(editable);
    options.initialValue = undefined;
    root = el;
    bindEditorEvents(el, editor, schema, options, typingMarks, flushTyping, canEdit);
    return editable;
  };

  type RangeAction<A extends unknown[], T> = (root: HTMLElement, range: Range, schema: Schema, ...args: A) => T;
  const withRange = <A extends unknown[], T>(run: RangeAction<A, T>, ...args: A): T | undefined => {
    const range = currentRange(run);
    if (range) return run(root!, range, schema, ...args);
  };

  const edit = <A extends unknown[]>(run: RangeAction<A, void>, ...args: A): void =>
    editor.change(() => withRange(run, ...args));

  const editMark = (tag: string | null, action: MarkAction, attrs?: Record<string, string>, text?: string): void => {
    edit((root, range) => {
      if (action === 'remove' && (!tag || tag === 'a')) {
        const offset = textOffset(root);
        typingMarks.unlinked = selectedFormats(root, range, ['a']).map(link => offset(link));
      }
      if (tag === null) clearFormatting(root, range, schema);
      else {
        const spec = canonicalSpec(schema.marks, tag);
        if (!spec) return;
        if (action === 'toggle' && range.collapsed) {
          const marks = pendingAt(range);
          const active = marks?.get(tag) ?? isMarkActive(root, range, spec);
          followCaret(range, new Map(marks).set(tag, !active));
          typingUntil = 0;
          notify();
        } else applyMark(root, range, spec, action, attrs, text);
      }
    });
  };

  const syncExtensions = (previous = schema.image) => {
    if (!content) return;
    const publish = (removed?: boolean) => {
      content!.normalize();
      recordDocument(content!);
      if (removed) selections = new WeakMap();
      updateDocument(true);
    };
    for (const extension of options.extensions) extension.bind?.(editor, publish, typingMarks, schema, notify);
    previous?.sync(editor, schema, canEdit, flushTyping, typingMarks.composing, insertInline, publish, history);
  };

  const editor: EditorInstance = {
    get el() {
      return root;
    },
    get extensions() {
      return options.extensions;
    },
    get revision() {
      return revision;
    },

    history: {
      undo: () => restoreHistory(true),
      redo: () => restoreHistory(false),
      canUndo: () => editor.isEditable && cursor > 0,
      canRedo: () => editor.isEditable && cursor < history.length,
    },

    mount(host) {
      content ??= createDocument();
      host.append(root!);
      syncExtensions();
      document.addEventListener('selectionchange', handleSelectionChange);
      notify();
    },

    unmount() {
      finishEditing();
      followCaret();
      root?.remove();
      document.removeEventListener('selectionchange', handleSelectionChange);
      notify();
    },

    destroy() {
      finishEditing(true);
      if (changeFrame != null) cancelAnimationFrame(changeFrame);
      changeFrame = undefined;
    },

    setOptions(next) {
      const { readOnly, extensions } = options;
      const { names, image, tags } = schema;
      if (next.maxLength != null && options.maxLength == null) recordedCount = editor.getCharacterCount();
      Object.assign(options, next);
      const modeChanged = !readOnly !== !options.readOnly;
      let tagsChanged = false;
      if (!sameItems(options.extensions, extensions)) {
        // Event handlers and deferred image updates share this editor's current schema.
        Object.assign(schema, createSchema(options.extensions));
        tagsChanged = !sameItems(tags, schema.tags);
        content?.invalidate(tagsChanged && recordedSelector);
        syncExtensions(image);
      } else if (!modeChanged) return;
      if (modeChanged && root) {
        finishEditing();
        followCaret();
        updateEditable(root);
      }
      // Recheck command state even when React recreates an equivalent inline extension.
      notify(modeChanged || tagsChanged || !sameItems(names, schema.names));
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    execute(command, value) {
      const run = lookup(options.extensions, command, 'commands');
      if (run) return editor.change(() => run(editor, value));
      if (command === 'clearFormatting') return editMark(null, 'remove');
      throw new Error(`Command not found: ${command}`);
    },

    isActive(commandOrName, value) {
      const extension = root && lookup(options.extensions, commandOrName);
      return !!(extension && (extension.ownSelection || currentRange()) && extension.isActive?.(editor, commandOrName, value));
    },

    get isEditable() {
      return !options.readOnly;
    },
    setEditable: editable => editor.setOptions({ readOnly: !editable }),
    focus() {
      root?.focus();
    },
    getSelection() {
      flush();
      const path = root && !typingMarks.composing && saveSelection(root);
      if (!path) return null;
      const snapshot = { collapsed: path[0] === path[1] };
      selections.set(snapshot, path);
      return snapshot;
    },
    hasSelection: snapshot => selections.has(snapshot),
    restoreSelection(snapshot) {
      flush();
      const current = () => snapshot && root?.isConnected && !typingMarks.composing && selections.get(snapshot);
      if (!current()) return false;
      editor.focus();
      // Focus handlers can load a different document.
      flush();
      const path = current();
      if (!path || root !== document.activeElement) return false;
      restoreSelection(root!, path, schema);
      return true;
    },
    getSelectedText: () => selectedText(currentRange(selectedText), schema, ''),
    getSelectionRect: () => currentRange()?.getBoundingClientRect() ?? null,

    insertText: text => edit(insertText, text),
    insertHTML: html => edit(pasteContent, html),
    replaceSelection: text => edit(insertText, text, true),
    getText: () => content?.getText() ?? '',
    getCharacterCount: () => content?.count() ?? 0,
    getWordCount: () => content?.count(true) ?? 0,
    isEmpty: () => !root || (!document.createTreeWalker(root, SHOW_TEXT).nextNode() &&
      !root.querySelector('img,table,input')),
    clearContent() {
      if (canEdit()) replace('');
    },

    getHTML() {
      flush();
      return content?.getHTML(options.sanitize !== false) ?? '';
    },

    getJSON() {
      flush();
      return { type: 'doc', content: content?.getJSON() ?? [] };
    },

    setHTML: replace,

    change(run) {
      if (!content || !canEdit()) return;
      if (changing) return run();
      flush();
      schema.align?.();
      lastSelection = saveSelection(root!) ?? lastSelection;
      const before = typingMarks.pending;
      changing = true;
      try {
        run();
      } finally {
        changing = false;
        flush(false, before);
        schema.preview?.flush();
      }
    },

    toggleMark: tag => editMark(tag, 'toggle'),
    setMark: (tag, attrs, text) => editMark(tag, 'set', attrs, text),
    removeMark: tag => editMark(tag, 'remove'),
    isMarkActive: tag => !!withRange((root, range) => {
      const spec = canonicalSpec(schema.marks, tag);
      return spec && (pendingAt(range)?.get(tag) ?? isMarkActive(root, range, spec));
    }),

    selectedBlocks: () => withRange(selectedTargets) ?? [],
    setBlock: tag => edit(setBlock, tag),
    toggleBlock: tag => edit(setBlock, tag, 'toggle'),
    isBlockActive: tag => !!withRange(isBlockActive, tag),
    toggleList: tag => edit(setBlock, tag, 'list'),
    isListActive: tag => !!withRange(isBlockActive, tag, true),
    setBlockStyle: (property, value) => edit(setBlockStyle, property, value),
    getBlockStyle: property => editor.selectedBlocks()[0]?.style.getPropertyValue(property) || null,
  };

  return Object.assign(editor, initialOptions.markdown?.createMarkdownMethods?.({
    get ownerDocument() {
      return root?.ownerDocument ?? document;
    },
    replace,
    read(serialize) {
      flush();
      return serialize(root, schema);
    },
  }));
}
