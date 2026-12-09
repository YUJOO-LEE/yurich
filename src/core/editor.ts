import type {
  DocumentJSON, EditorInstance, EditorOptions, MarkdownEditorInstance, MarkdownEditorOptions, MarkSpec, ReplaceDocumentOptions,
} from './types';
import { createSchema } from './schema';
import { createHistory } from './history';
import { getRange, restoreSelection, saveSelection, type SelectionPath } from './selection';
import { applyMark, removeMark, toggleMark } from './marks';
import { getBlockStyle, isBlockActive, setBlock, setBlockStyle } from './blocks';
import { isListActive, toggleList } from './lists';
import { createEditableDocument, type EditableDocument } from './editable-document';
import { bindEditorEvents } from './editor-events';
import { createTypingMarks } from './typing-marks';

const sameBlocks = (a: string[], b: string[]): boolean =>
  a.length === b.length && a.every((block, index) => block === b[index]);

export function createEditor(options: MarkdownEditorOptions): MarkdownEditorInstance;
export function createEditor(options: EditorOptions): EditorInstance;
export function createEditor(initialOptions: EditorOptions | MarkdownEditorOptions): EditorInstance {
  let options = initialOptions;
  let schema = createSchema(options.extensions);
  const history = createHistory(options.historyLimit ?? 100);
  const typingMarks = createTypingMarks();

  let content: EditableDocument | null = null;
  let initialDocument: string | DocumentFragment | undefined = options.initialValue;
  let composing = false;
  let changeDepth = 0;
  let revision = 0;
  let changeFrame: number | null = null;
  const listeners = new Set<() => void>();

  let recordedBlocks: string[] = [];
  let lastSelection: SelectionPath | null = null;

  const notify = (): void => {
    revision++;
    listeners.forEach(listener => listener());
  };

  const scheduleChange = (): void => {
    if (changeFrame !== null) return;
    changeFrame = requestAnimationFrame(() => {
      changeFrame = null;
      options.onChange?.(editor.getHTML());
      options.onChangeJSON?.(editor.getJSON());
    });
  };

  const flush = (source: 'edit' | 'typing' | 'formattedTyping' = 'edit'): void => {
    if (!content?.normalizeChanges(schema, composing)) return;
    const { root } = content;
    if (source === 'formattedTyping') typingMarks.trackInput(root);
    const blocks = content.rawBlocks();
    const selection = saveSelection(root);
    if (!sameBlocks(blocks, recordedBlocks)) {
      history.record({ blocks, before: lastSelection, after: selection }, source !== 'edit');
      recordedBlocks = blocks;
      scheduleChange();
    }
    lastSelection = selection ?? lastSelection;
    notify();
  };

  const restoreHistory = (direction: 'undo' | 'redo'): void => {
    const editable = content;
    if (!editable) return;
    flush();
    const target = history[direction](blocks => editable.replaceBlocks(recordedBlocks, blocks, schema));
    if (!target) return;
    typingMarks.clear();
    const { root } = editable;
    const { blocks } = target;
    recordedBlocks = editable.rawBlocks();

    restoreSelection(root, target.selection, sameBlocks(recordedBlocks, blocks) ? undefined : blocks.join(''));
    lastSelection = saveSelection(root);
    notify();
    scheduleChange();
  };

  const handleSelectionChange = (() => {
    let wasInside = false;
    return (): void => {
      const root = content?.root;
      const range = root ? getRange(root) : null;
      const isInside = range !== null;
      if (!composing) {
        typingMarks.sync(range);
        if (root && isInside) lastSelection = saveSelection(root);
      }
      // Leaving the editor must also be reported, or toolbar buttons stay pressed
      if (isInside || wasInside) notify();
      wasInside = isInside;
    };
  })();

  const resetDocumentState = (editable: EditableDocument): void => {
    editable.normalizeDocument(schema);
    recordedBlocks = editable.rawBlocks();
    history.reset(recordedBlocks);
    lastSelection = null;
  };

  const replace = (source: string | DocumentFragment, { history: keepHistory = true }: ReplaceDocumentOptions = {}): void => {
    if (!content) {
      initialDocument = typeof source === 'string' ? source : source.cloneNode(true) as DocumentFragment;
      return;
    }

    flush();
    content.replace(source, schema);
    typingMarks.clear();
    if (keepHistory) {
      flush();
      return;
    }

    resetDocumentState(content);
    notify();
    scheduleChange();
  };

  const readContent = (): EditableDocument | null => {
    flush();
    return content;
  };

  const createDocument = (): EditableDocument => {
    const el = document.createElement('div');
    el.contentEditable = 'true';
    el.setAttribute('role', 'textbox');
    el.setAttribute('aria-multiline', 'true');
    el.tabIndex = 0;

    const editable = createEditableDocument(el, () => flush('typing'));
    editable.replace(initialDocument ?? '', schema);
    resetDocumentState(editable);
    initialDocument = undefined;
    bindEditorEvents(el, editor, {
      get schema() { return schema; },
      get composing() { return composing; },
      prepareTyping: () => typingMarks.prepare(el),
      formatTyping(text) {
        if (typingMarks.applyToInput(el, text)) flush('formattedTyping');
      },
      flushTyping: () => flush('typing'),
      beginComposition() {
        typingMarks.prepare(el);
        composing = true;
      },
      endComposition(text) {
        composing = false;
        flush(typingMarks.applyToInput(el, text) ? 'formattedTyping' : 'typing');
      },
    });
    editable.observe();
    return editable;
  };

  const markSpec = (tag: string): MarkSpec | null => {
    const spec = schema.marks.get(tag);
    return spec && spec.tag === tag ? spec : null;
  };

  const edit = (run: (el: HTMLElement, range: Range) => void): void => {
    editor.change(() => {
      const root = content?.root;
      const range = root && getRange(root);
      if (root && range) run(root, range);
    });
  };

  const query = <T>(fallback: T, run: (el: HTMLElement, range: Range) => T): T => {
    const root = content?.root;
    const range = root && getRange(root);
    return root && range ? run(root, range) : fallback;
  };

  const editRoot = (run: (root: HTMLElement) => void): void => {
    editor.change(() => {
      if (content) run(content.root);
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
      undo: () => restoreHistory('undo'),
      redo: () => restoreHistory('redo'),
      canUndo: () => history.canUndo(),
      canRedo: () => history.canRedo(),
    },

    mount(host) {
      content ??= createDocument();
      host.append(content.root);
      document.addEventListener('selectionchange', handleSelectionChange);
    },

    unmount() {
      typingMarks.clear();
      content?.root.remove();
      document.removeEventListener('selectionchange', handleSelectionChange);
    },

    destroy() {
      history.cancelTimer();
      if (changeFrame !== null) {
        cancelAnimationFrame(changeFrame);
        changeFrame = null;
      }
    },

    setOptions(next) {
      const extensionsChanged =
        next.extensions !== undefined &&
        (next.extensions.length !== options.extensions.length ||
          next.extensions.some((ext, index) => ext !== options.extensions[index]));

      options = { ...options, ...next };
      if (!content && 'initialValue' in next) initialDocument = next.initialValue;
      if (extensionsChanged) {
        typingMarks.clear();
        schema = createSchema(options.extensions);
        content?.invalidateCache();
      }
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    execute(command, value) {
      for (const ext of options.extensions) {
        const run = ext.commands?.[command];
        if (run) {
          editor.change(() => run(editor, value));
          return;
        }
      }
      throw new Error(`Command not found: ${command}`);
    },

    isActive(commandOrName, value) {
      if (!content || !getRange(content.root)) return false;
      const ext =
        options.extensions.find(e => e.commands?.[commandOrName] && e.isActive) ??
        options.extensions.find(e => e.name === commandOrName && e.isActive);
      return ext?.isActive?.(editor, commandOrName, value) ?? false;
    },

    getHTML() {
      return readContent()?.getHTML(schema, options.sanitize !== false) ?? '';
    },

    getJSON(): DocumentJSON {
      return readContent()?.getJSON(schema) ?? { type: 'doc', content: [] };
    },

    setHTML: replace,

    change(run) {
      if (!content || composing) return;
      if (changeDepth > 0) {
        run();
        return;
      }
      flush();
      lastSelection = saveSelection(content.root) ?? lastSelection;
      changeDepth++;
      try {
        run();
      } finally {
        changeDepth--;
      }
      flush();
    },

    toggleMark(tag) {
      const spec = markSpec(tag);
      if (!spec) return;
      edit((el, range) => {
        if (typingMarks.toggle(el, range, spec)) {
          history.finishTyping();
          notify();
          return;
        }
        toggleMark(el, range, spec);
      });
    },
    setMark(tag, attrs, text) {
      const spec = markSpec(tag);
      if (spec) edit((el, range) => applyMark(el, range, spec, attrs, text));
    },
    removeMark(tag) {
      const spec = markSpec(tag);
      if (spec) edit((el, range) => removeMark(el, range, spec));
    },
    isMarkActive(tag) {
      const spec = markSpec(tag);
      return spec ? query(false, (el, range) => typingMarks.isActive(el, range, spec)) : false;
    },

    setBlock(tag) {
      editRoot(root => setBlock(root, schema, tag));
    },
    toggleBlock(tag) {
      editRoot(root => setBlock(root, schema, tag, true));
    },
    isBlockActive(tag) {
      return content ? isBlockActive(content.root, schema, tag) : false;
    },
    toggleList(tag) {
      editRoot(root => toggleList(root, schema, tag));
    },
    isListActive(tag) {
      return content ? isListActive(content.root, schema, tag) : false;
    },
    setBlockStyle(property, value) {
      editRoot(root => setBlockStyle(root, schema, property, value));
    },
    getBlockStyle(property) {
      return content ? getBlockStyle(content.root, schema, property) : null;
    },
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
