import type {
  EditorInstance, EditorOptions, EditorSelection, MarkdownEditorInstance, MarkdownEditorOptions, MarkSpec, ReplaceDocumentOptions,
} from './types';
import { createSchema, type Schema } from './schema';
import { createHistory } from './history';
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

export function createEditor(options: MarkdownEditorOptions): MarkdownEditorInstance;
export function createEditor(options: EditorOptions): EditorInstance;
export function createEditor(initialOptions: EditorOptions | MarkdownEditorOptions): EditorInstance {
  let options = initialOptions;
  let schema = createSchema(options.extensions);
  const history = createHistory(options.historyLimit ?? 100);
  const typingMarks = createTypingMarks();

  let content: EditableDocument | null = null;
  let initialDocument: string | DocumentFragment | undefined = options.initialValue;
  let changing = false;
  let revision = 0;
  let changeFrame: number | null = null;
  let deferred = false;
  const listeners = new Set<() => void>();

  let recordedBlocks: string[] = [];
  let lastSelection: SelectionPath | null = null;
  let selections: WeakMap<EditorSelection, SelectionPath> | undefined;

  const currentRange = () => content && getRange(content.root);
  const canEdit = () => !options.readOnly && !typingMarks.composing;

  const notify = (): void => {
    revision++;
    listeners.forEach(listener => listener());
  };

  const scheduleChange = (): void => {
    if (changeFrame !== null || (!options.onChange && !options.onChangeJSON)) return;
    changeFrame = requestAnimationFrame(() => {
      changeFrame = null;
      if (typingMarks.composing) {
        deferred = true;
        return;
      }
      options.onChange?.(editor.getHTML());
      options.onChangeJSON?.(editor.getJSON());
    });
  };

  const flush = (isTyping = false, followCaret = false): void => {
    if (typingMarks.composing) return;
    if (deferred) {
      deferred = false;
      scheduleChange();
    }
    if (!content?.normalizeChanges(schema)) return;
    selections = undefined;
    if (followCaret) typingMarks.follow(currentRange());
    const blocks = content.rawBlocks();
    const selection = saveSelection(content.root);
    if (!sameItems(blocks, recordedBlocks)) {
      history.record({ blocks, before: lastSelection, after: selection }, isTyping);
      recordedBlocks = blocks;
      scheduleChange();
    }
    lastSelection = selection ?? lastSelection;
    notify();
  };

  const flushTyping = (followCaret = false) => flush(true, followCaret);

  const restoreHistory = (undo: boolean): void => {
    if (!canEdit()) return;
    const editable = readContent();
    if (!editable) return;
    const restored = history.step(undo, (blocks, selection) => {
      editable.replaceBlocks(recordedBlocks, blocks, schema);
      selections = undefined;
      typingMarks.clear();
      recordedBlocks = editable.rawBlocks();
      restoreSelection(editable.root, selection, schema, sameItems(recordedBlocks, blocks) ? undefined : blocks.join(''));
      lastSelection = saveSelection(editable.root);
    });
    if (restored) {
      notify();
      scheduleChange();
    }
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
    selections = undefined;
    editable.normalizeChanges(schema, true);
    recordedBlocks = editable.rawBlocks();
    history.reset(recordedBlocks);
    lastSelection = null;
  };

  // Removing or replacing the editing surface can cancel IME without compositionend.
  const finishTyping = (): void => {
    typingMarks.composing = false;
    flushTyping();
    history.finishTyping();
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
    notify();
    scheduleChange();
  };

  const readContent = (): EditableDocument | null => {
    flush();
    return content;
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

  const markSpec = (tag: string): MarkSpec | null => {
    const spec = schema.marks.get(tag);
    return spec?.tag === tag ? spec : null;
  };

  type RangeAction<A extends unknown[], T> = (root: HTMLElement, range: Range, schema: Schema, ...args: A) => T;
  const withRange = <A extends unknown[], T>(run: RangeAction<A, T>, ...args: A): T | undefined => {
    const range = currentRange();
    if (content && range) return run(content.root, range, schema, ...args);
  };

  const edit = <A extends unknown[]>(run: RangeAction<A, void>, ...args: A): void =>
    editor.change(() => withRange(run, ...args));

  const editMark = (tag: string, action: MarkAction, attrs?: Record<string, string>, text?: string): void => {
    const spec = markSpec(tag);
    if (!spec) return;
    edit((root, range) => {
      if (action === 'toggle' && range.collapsed) {
        typingMarks.toggle(root, range, spec);
        history.finishTyping();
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
      canUndo: () => !options.readOnly && history.canStep(true),
      canRedo: () => !options.readOnly && history.canStep(false),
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
      if (changeFrame !== null) cancelAnimationFrame(changeFrame);
      changeFrame = null;
    },

    setOptions(next) {
      const { readOnly, extensions } = options;
      options = { ...options, ...next };
      if (!content && 'initialValue' in next) initialDocument = next.initialValue;
      const schemaChanged = !sameItems(options.extensions, extensions);
      const modeChanged = !!readOnly !== !!options.readOnly;
      if (!schemaChanged && !modeChanged) return;
      if (schemaChanged) {
        schema = createSchema(options.extensions);
        content?.invalidateCache();
      }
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
      const root = readContent()?.root;
      const path = root && !typingMarks.composing && saveSelection(root);
      if (!path) return null;
      const snapshot = { collapsed: path[0] === path[1] };
      (selections ??= new WeakMap()).set(snapshot, path);
      return snapshot;
    },
    restoreSelection(snapshot) {
      const root = readContent()?.root;
      if (!snapshot || !selections?.has(snapshot) || !root?.isConnected || typingMarks.composing) return false;
      root.focus();
      // Focus handlers can load a different document.
      flush();
      const path = selections?.get(snapshot);
      if (!path || !root.isConnected || typingMarks.composing) return false;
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
    getText: () => content ? plainText(content.root, schema) : '',
    isEmpty: () => !content || !document.createTreeWalker(content.root, NodeFilter.SHOW_TEXT).nextNode(),
    clearContent() {
      if (canEdit()) replace('');
    },

    getHTML() {
      return readContent()?.getHTML(schema, options.sanitize !== false) ?? '';
    },

    getJSON() {
      return readContent()?.getJSON(schema) ?? { type: 'doc', content: [] };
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
      const spec = markSpec(tag);
      return !!spec && !!withRange((root, range) => typingMarks.isActive(root, range, spec));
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
      const current = readContent();
      return serialize(current?.root ?? null, schema);
    },
  }));
}
