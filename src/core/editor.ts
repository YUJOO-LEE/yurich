import type {
  EditorInstance, EditorOptions, EditorSelection, MarkdownAdapter, MarkdownEditorInstance, MarkdownEditorOptions, ReplaceDocumentOptions,
} from './types';
import { canonicalSpec, createSchema, type Schema } from './schema';
import { getRange, restoreSelection, saveSelection, textOffset, type SelectionPath } from './selection';
import { applyMark, clearFormatting, type MarkAction } from './marks';
import { isBlockActive, selectedTargets, setBlock, setBlockStyle } from './blocks';
import { selectedFormats } from './auto-link';
import { createEditableDocument, historyHTML, type EditableDocument } from './editable-document';
import { bindEditorEvents } from './editor-events';
import { lookup } from './commands';
import { createTypingMarks, type PendingMarks } from './typing-marks';
import { insertInline, pasteContent, insertText } from './clipboard';
import { selectedText } from './serialize';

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
  const typingMarks = createTypingMarks();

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
  // Only history needs paths. Live selections expire as soon as the document changes.
  let selections: WeakMap<EditorSelection, Parameters<Selection['setBaseAndExtent']>> | undefined;

  const currentRange = () => root && getRange(root, undefined, changing);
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

  const notify = (): void => {
    revision++;
    listeners.forEach(listener => listener());
  };

  const updateDocument = (changed?: boolean): void => {
    if (root?.getAttribute('aria-placeholder')) {
      root.toggleAttribute('data-empty', editor.isEmpty());
    }
    if (changed === undefined) return;
    if (changed) scheduleChange();
    notify();
  };

  const flush = (isTyping?: boolean, before?: PendingMarks, loading = false): void => {
    if (typingMarks.composing) {
      content?.collect();
      return updateDocument();
    }
    if (changeFrame === null) scheduleChange();
    if (!content?.normalize(schema)) return;
    const blocks = content.blocks();
    if (options.maxLength != null) {
      const count = content.count(schema);
      if (!loading && count > options.maxLength && count > recordedCount) {
        typingMarks.rejected = true;
        if (content.restore(blocks, recordedBlocks, schema, recordedSelector)) {
          restoreSelection(root!, lastSelection, schema);
          if (typingMarks.pending) typingMarks.follow(currentRange(), typingMarks.pending);
          updateDocument(false);
        }
        return;
      }
      recordedCount = count;
    }
    selections = undefined;
    const pending = typingMarks.pending;
    if (pending && (isTyping || before !== pending)) typingMarks.follow(currentRange(), pending);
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
    if (options.maxLength != null) recordedCount = editable.count(schema);
    recordedSelector = schema.blockSelector;
  };

  const restoreHistory = (undo: boolean): void => {
    if (!content || !canEdit()) return;
    flush();
    typingUntil = 0;
    const entry = history[undo ? cursor - 1 : cursor];
    if (!entry) return;
    const [blocks, selection, originalSelector, pending, unlinked] = entry[undo ? 0 : 1];
    if (!content.restore(recordedBlocks, blocks, schema, originalSelector)) return;
    // Commit after parsing succeeds, before restoring the selection can trigger focus handlers.
    cursor += undo ? -1 : 1;
    selections = undefined;
    recordDocument(content);
    restoreSelection(root!, selection, schema,
      sameItems(recordedBlocks, blocks) ? undefined : historyHTML(blocks), originalSelector);
    typingMarks.unlinked = unlinked;
    typingMarks.follow(currentRange(), pending);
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
    editable.normalize(schema, true);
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

    content.replace(source, schema, finishEditing);
    typingMarks.unlinked = undefined;
    selections = undefined;
    typingMarks.follow();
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

    const editable = createEditableDocument(el, flushTyping);
    editable.replace(options.initialValue ?? '', schema);
    resetDocumentState(editable);
    options.initialValue = undefined;
    root = el;
    bindEditorEvents(el, editor, schema, options, typingMarks, flushTyping, canEdit);
    return editable;
  };

  type RangeAction<A extends unknown[], T> = (root: HTMLElement, range: Range, schema: Schema, ...args: A) => T;
  const withRange = <A extends unknown[], T>(run: RangeAction<A, T>, ...args: A): T | undefined => {
    const range = currentRange();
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
          typingMarks.toggle(root, range, spec);
          typingUntil = 0;
          notify();
        } else applyMark(root, range, spec, action, attrs, text);
      }
    });
  };

  const syncExtensions = (previous = schema.image) => {
    if (!content) return;
    const publish = (removed?: boolean) => {
      content!.normalize(schema);
      recordDocument(content!);
      if (removed) selections = undefined;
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
      typingMarks.follow();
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
      if (next.maxLength != null && options.maxLength == null) recordedCount = editor.getCharacterCount();
      Object.assign(options, next);
      const modeChanged = !readOnly !== !options.readOnly;
      if (!sameItems(options.extensions, extensions)) {
        const { image, tags } = schema;
        // Event handlers and deferred image updates share this editor's current schema.
        Object.assign(schema, createSchema(options.extensions));
        content?.invalidate(!sameItems(tags, schema.tags) && recordedSelector);
        syncExtensions(image);
      } else if (!modeChanged) return;
      if (modeChanged && root) {
        finishEditing();
        typingMarks.follow();
        updateEditable(root);
      }
      // Inline React extensions can be recreated on every subscriber render.
      if (modeChanged || !sameItems(extensions.map(ext => ext.name), options.extensions.map(ext => ext.name))) notify();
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
      return !!((extension?.ownSelection || currentRange()) && extension?.isActive?.(editor, commandOrName, value));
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
      const range = root && !typingMarks.composing && getRange(root);
      if (!range) return null;
      const sel = getSelection()!;
      const snapshot = { collapsed: range.collapsed };
      (selections ??= new WeakMap()).set(snapshot, [sel.anchorNode!, sel.anchorOffset, sel.focusNode!, sel.focusOffset]);
      return snapshot;
    },
    restoreSelection(snapshot) {
      flush();
      const current = () => snapshot && root?.isConnected && !typingMarks.composing && selections?.get(snapshot);
      if (!current()) return false;
      editor.focus();
      // Focus handlers can load a different document.
      flush();
      const points = current();
      if (points) getSelection()!.setBaseAndExtent(...points);
      return !!points;
    },
    getSelectedText: () => selectedText(currentRange(), schema, ''),
    getSelectionRect: () => currentRange()?.getBoundingClientRect() ?? null,

    insertText: text => edit(insertText, text),
    insertHTML: html => edit(pasteContent, html),
    replaceSelection: text => edit(insertText, text, true),
    getText: () => content?.getText(schema) ?? '',
    getCharacterCount: () => content?.count(schema) ?? 0,
    getWordCount: () => content?.count(schema, true) ?? 0,
    isEmpty: () => !root || (!document.createTreeWalker(root, NodeFilter.SHOW_TEXT).nextNode() &&
      !root.querySelector('img,table,input')),
    clearContent() {
      if (canEdit()) replace('');
    },

    getHTML() {
      flush();
      return content?.getHTML(schema, options.sanitize !== false) ?? '';
    },

    getJSON() {
      flush();
      return { type: 'doc', content: content?.getJSON(schema) ?? [] };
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
      return spec && typingMarks.isActive(root, range, spec);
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
