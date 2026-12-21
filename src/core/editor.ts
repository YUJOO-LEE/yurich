import type {
  EditorInstance, EditorOptions, EditorSelection, MarkdownEditorInstance, MarkdownEditorOptions, ReplaceDocumentOptions,
} from './types';
import { createSchema, type Schema } from './schema';
import { getRange, restoreSelection, saveSelection, type SelectionPath } from './selection';
import { applyMark, type MarkAction } from './marks';
import { getBlockStyle, isBlockActive, setBlock, setBlockStyle } from './blocks';
import { isListActive, toggleList } from './lists';
import { createEditableDocument, type EditableDocument } from './editable-document';
import { bindEditorEvents } from './editor-events';
import { lookup, findStateExtension } from './commands';
import { createTypingMarks } from './typing-marks';
import { insertHTML, insertText } from './clipboard';
import { plainText } from './serialize';

const sameItems = <T>(a: T[], b: T[]): boolean =>
  a.length === b.length && a.every((item, index) => item === b[index]);

// Paths belong to the exact markup they were captured against, including after a schema change.
type Snapshot = [blocks: string[], selection: SelectionPath | null, blockSelector: string];
type HistoryEntry = [before: Snapshot, after: Snapshot];
const GROUP_INTERVAL = 300;

export function createEditor(options: MarkdownEditorOptions): MarkdownEditorInstance;
export function createEditor(options: EditorOptions): EditorInstance;
export function createEditor(initialOptions: EditorOptions | MarkdownEditorOptions): EditorInstance {
  let options = initialOptions;
  let schema = createSchema(options.extensions);
  const typingMarks = createTypingMarks();

  let content: EditableDocument | null = null;
  let initialDocument: string | DocumentFragment | undefined = initialOptions.initialValue;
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
  let lastSelection: SelectionPath | null = null;
  let selections: WeakMap<EditorSelection, SelectionPath> | undefined;

  const currentRange = () => content && getRange(content.root);
  const canEdit = () => editor.isEditable && !typingMarks.composing;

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
    if (content?.root.getAttribute('aria-placeholder')) {
      content.root.toggleAttribute('data-empty', editor.isEmpty());
    }
    if (changed === undefined) return;
    if (changed) scheduleChange();
    notify();
  };

  const flush = (isTyping?: boolean, followCaret?: boolean): void => {
    if (typingMarks.composing) return updateDocument();
    if (changeFrame === null) scheduleChange();
    if (!content?.normalize(schema)) return;
    selections = undefined;
    if (followCaret) typingMarks.follow(currentRange());
    const blocks = content.blocks();
    const selection = saveSelection(content.root);
    const changed = !sameItems(blocks, recordedBlocks);
    if (changed) {
      const now = performance.now();
      const after: Snapshot = [blocks, selection, schema.blockSelector];
      if (cursor && isTyping && now < typingUntil) {
        history[cursor - 1][1] = after;
      } else {
        history.length = cursor;
        history.push([[recordedBlocks, lastSelection, recordedSelector], after]);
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

  const flushTyping = (followCaret?: boolean) => flush(true, followCaret);

  const restoreHistory = (undo: boolean): void => {
    if (!content || !canEdit()) return;
    flush();
    typingUntil = 0;
    const entry = history[undo ? cursor - 1 : cursor];
    if (!entry) return;
    const [blocks, selection, originalSelector] = entry[undo ? 0 : 1];
    if (!content.restore(recordedBlocks, blocks, schema, originalSelector)) return;
    // Commit after parsing succeeds, before restoring the selection can trigger focus handlers.
    cursor += undo ? -1 : 1;
    selections = undefined;
    typingMarks.clear();
    recordedBlocks = content.blocks();
    recordedSelector = schema.blockSelector;
    restoreSelection(content.root, selection, schema,
      sameItems(recordedBlocks, blocks) ? undefined : blocks.join(''), originalSelector);
    lastSelection = saveSelection(content.root);
    updateDocument(true);
  };

  let wasInside = false;
  const handleSelectionChange = (): void => {
    const range = currentRange();
    if (!typingMarks.composing) {
      typingMarks.sync(range);
      if (content && range) lastSelection = saveSelection(content.root);
    }
    // Leaving the editor must also be reported, or toolbar buttons stay pressed
    if (range || wasInside) notify();
    wasInside = !!range;
  };

  const resetDocumentState = (editable: EditableDocument): void => {
    editable.normalize(schema, true);
    recordedBlocks = editable.blocks();
    recordedSelector = schema.blockSelector;
    history.length = cursor = 0;
    typingUntil = 0;
    lastSelection = null;
  };

  // Removing or replacing the editing surface can cancel IME without compositionend.
  const finishTyping = (): void => {
    typingMarks.composing = false;
    flushTyping();
    typingUntil = 0;
    if (content) lastSelection = saveSelection(content.root) ?? lastSelection;
  };

  const replace = (source: string | DocumentFragment, { history: keepHistory = true }: ReplaceDocumentOptions = {}): void => {
    if (!content) {
      initialDocument = typeof source === 'string' ? source : source.cloneNode(true) as DocumentFragment;
      return;
    }

    content.replace(source, schema, finishTyping);
    selections = undefined;
    typingMarks.clear();
    if (keepHistory) return flush();

    resetDocumentState(content);
    updateDocument(true);
  };

  const updateEditable = (el: HTMLElement): void => {
    el.contentEditable = String(!options.readOnly);
    el.setAttribute('aria-readonly', String(!!options.readOnly));
  };

  const createDocument = (): EditableDocument => {
    const el = document.createElement('div');
    updateEditable(el);
    el.setAttribute('role', 'textbox');
    el.setAttribute('aria-multiline', 'true');
    el.tabIndex = 0;

    const editable = createEditableDocument(el, flushTyping);
    editable.replace(initialDocument ?? '', schema);
    resetDocumentState(editable);
    initialDocument = undefined;
    bindEditorEvents(el, editor, () => schema, typingMarks, flushTyping);
    return editable;
  };

  type RangeAction<A extends unknown[], T> = (root: HTMLElement, range: Range, schema: Schema, ...args: A) => T;
  const withRange = <A extends unknown[], T>(run: RangeAction<A, T>, ...args: A): T | undefined => {
    const range = currentRange();
    if (content && range) return run(content.root, range, schema, ...args);
  };

  const edit = <A extends unknown[]>(run: RangeAction<A, void>, ...args: A): void =>
    editor.change(() => withRange(run, ...args));

  const editMark = (tag: string, action: MarkAction, attrs?: Record<string, string>, text?: string): void => {
    const spec = schema.marks.get(tag);
    if (!spec || spec.tag !== tag) return;
    edit((root, range) => {
      if (action === 'toggle' && range.collapsed) {
        typingMarks.toggle(root, range, spec);
        typingUntil = 0;
        notify();
      } else applyMark(root, range, spec, action, attrs, text);
    });
  };

  const editor: EditorInstance = {
    get el() {
      return content?.root ?? null;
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
      host.append(content.root);
      document.addEventListener('selectionchange', handleSelectionChange);
      notify();
    },

    unmount() {
      finishTyping();
      typingMarks.clear();
      content?.root.remove();
      document.removeEventListener('selectionchange', handleSelectionChange);
      notify();
    },

    destroy() {
      finishTyping();
      if (changeFrame != null) cancelAnimationFrame(changeFrame);
      changeFrame = undefined;
    },

    setOptions(next) {
      const { readOnly, extensions } = options;
      options = { ...options, ...next };
      if (!content && 'initialValue' in next) initialDocument = next.initialValue;
      const modeChanged = !!readOnly !== !!options.readOnly;
      if (!sameItems(options.extensions, extensions)) {
        const previous = schema;
        schema = createSchema(options.extensions);
        // A newly enabled inline mark may reuse a former block tag or alias.
        content?.invalidate((previous.blockSelector !== schema.blockSelector ||
          !sameItems([...previous.marks.keys()], [...schema.marks.keys()])) &&
          recordedSelector.split(',').filter(tag => !schema.marks.has(tag)).join());
      } else if (!modeChanged) return;
      if (modeChanged && content) {
        finishTyping();
        updateEditable(content.root);
      }
      typingMarks.clear();
      // Inline React extensions can be recreated on every subscriber render.
      if (modeChanged || !sameItems(extensions.map(ext => ext.name), options.extensions.map(ext => ext.name))) notify();
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    execute(command, value) {
      const run = lookup(options.extensions, 'commands', command);
      if (!run) throw new Error(`Command not found: ${command}`);
      editor.change(() => run(editor, value));
    },

    isActive(commandOrName, value) {
      if (!currentRange()) return false;
      const ext = findStateExtension(options.extensions, commandOrName);
      return ext?.isActive?.(editor, commandOrName, value) ?? false;
    },

    get isEditable() {
      return !options.readOnly;
    },
    setEditable: editable => editor.setOptions({ readOnly: !editable }),
    focus() {
      content?.root.focus();
    },
    getSelection() {
      flush();
      const path = content && !typingMarks.composing && saveSelection(content.root);
      if (!path) return null;
      const snapshot = { collapsed: path[0] === path[1] };
      (selections ??= new WeakMap()).set(snapshot, path);
      return snapshot;
    },
    restoreSelection(snapshot) {
      flush();
      const root = editor.el;
      if (!root || !snapshot) return false;
      const current = () => !typingMarks.composing && root.isConnected && selections?.get(snapshot);
      if (!current()) return false;
      root.focus();
      // Focus handlers can load a different document.
      flush();
      const path = current();
      if (!path) return false;
      restoreSelection(root, path, schema);
      return true;
    },
    getSelectedText() {
      const range = currentRange();
      if (!range || range.collapsed) return '';
      const node = range.commonAncestorContainer;
      return node instanceof Text ? range.toString() : plainText(node, schema, range);
    },
    getSelectionRect: () => currentRange()?.getBoundingClientRect() ?? null,

    insertText: text => edit(insertText, text),
    insertHTML: html => edit(insertHTML, html),
    replaceSelection: text => edit(insertText, text, true),
    getText: () => content?.getText(schema) ?? '',
    isEmpty: () => !content || !document.createTreeWalker(content.root, NodeFilter.SHOW_TEXT).nextNode(),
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
      lastSelection = saveSelection(content.root) ?? lastSelection;
      changing = true;
      try {
        run();
      } finally {
        changing = false;
      }
      flush();
    },

    toggleMark: tag => editMark(tag, 'toggle'),
    setMark: (tag, attrs, text) => editMark(tag, 'set', attrs, text),
    removeMark: tag => editMark(tag, 'remove'),
    isMarkActive(tag) {
      const spec = schema.marks.get(tag);
      return !!spec && spec.tag === tag && !!withRange((root, range) => typingMarks.isActive(root, range, spec));
    },

    setBlock: tag => edit(setBlock, tag),
    toggleBlock: tag => edit(setBlock, tag, true),
    isBlockActive: tag => !!withRange(isBlockActive, tag),
    toggleList: tag => edit(toggleList, tag),
    isListActive: tag => !!withRange(isListActive, tag),
    setBlockStyle: (property, value) => edit(setBlockStyle, property, value),
    getBlockStyle: property => withRange(getBlockStyle, property) ?? null,
  };

  const markdown = 'markdown' in initialOptions ? initialOptions.markdown : undefined;
  if (typeof markdown?.createMarkdownMethods !== 'function') return editor;

  return Object.assign(editor, markdown.createMarkdownMethods({
    get ownerDocument() {
      return content?.root.ownerDocument ?? document;
    },
    replace,
    read(serialize) {
      flush();
      return serialize(editor.el, schema);
    },
  }));
}
