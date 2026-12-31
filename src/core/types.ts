import type { Schema } from './document/schema';
import type { ReadContext } from './html/sanitize';

export type AttributeRule = (value: string | null, el: Element) => string | null;

export type MarkSpec = {
  /** Lowercase tag the mark is written as */
  tag: string;
  /** Mark type in JSON */
  type: string;
  /** Other tags read as this mark and rewritten to `tag` */
  aliases?: string[];
  /** Attribute rules for editing and serialization. Return a value to keep it or null to drop it. */
  attrs?: Record<string, AttributeRule>;
};

export type BlockSpec = {
  tag: string;
  /** Node type in JSON */
  type: string;
  aliases?: string[];
  /** @internal Structural nodes are not text formatting targets. */
  structure?: boolean;
  /** @internal Interpret only the attributes and structure owned by this block. */
  read?: (source: Element, output: HTMLElement | NodeJSON, schema: Schema, editing?: boolean, context?: ReadContext) => void;
  /** @internal Maintain the editable DOM after native edits. */
  normalize?: (block: Element, schema: Schema) => void;
  /** @internal The table extension owns cell selection and span layout. */
  table?: {
    inputRange: (root: Node) => import('./dom/selection').InputRange | null;
    cellAt: (node: Node) => HTMLElement | null | undefined;
    prepareCells: (range: Range) => { separators: number; clear: () => void } | undefined;
    focusEnd: (node: Node, collapse: typeof import('./dom/selection').collapseToEnd) => void;
    grid: (table: HTMLTableElement) => { byRow: { cell: HTMLTableCellElement; left: number }[][]; width: number } | undefined;
  };
  /** @internal The task list owns its checkboxes, accessible names and input shortcut. */
  task?: {
    owns: (el: Element) => boolean;
    history: (block: Element, blocks: Schema['blocks']) => string | undefined;
    label: (node: Text) => void;
    input: (editor: EditorInstance, text: Text, end: number) => void;
  };
  /** Fixed attributes added to the JSON node */
  attrs?: Record<string, unknown>;
};

/** @internal */
export type InsertImages = (range: Range, fragment: DocumentFragment, focus: boolean) => void;

/** @internal */
export type ImageHistory = ReadonlyArray<ReadonlyArray<readonly [string[], ...unknown[]]>>;

/** @internal */
export type ImageSpec = {
  tag: 'img';
  type: 'image';
  options: import('../extensions/image/types').ImageOptions;
  attrs: Record<string, AttributeRule>;
  read: (node: Element, parent: Element | DocumentFragment, schema: Schema, context?: ReadContext) => void;
  json: (node: Element, output: NodeJSON[], marks: MarkJSON[]) => void;
  sync: (
    editor: EditorInstance, schema: Schema, canEdit: () => boolean, beforeRemove: () => void,
    composing: boolean | undefined,
    insert: typeof import('./input/clipboard').insertInline, publish: (removed?: boolean) => void, history: ImageHistory,
  ) => void;
  cancel: (editor: EditorInstance, destroy?: boolean) => void;
  paste: (editor: EditorInstance, data: DataTransfer, context: ReadContext | DragEvent) => boolean;
};

/** @internal */
export type ExtensionInput = {
  composing?: boolean;
  afterInput?: () => void;
  liftBlock?: (event: Event, range: Range) => void;
};

export type Extension = {
  name: string;
  marks?: MarkSpec[];
  /** @internal Non-editable inline content recognized before ordinary formatting. */
  atom?: {
    blockSelector(blocks: ReadonlyMap<string, BlockSpec>): string;
    read(element: Element): MarkSpec | undefined;
  };
  /** @internal Attach optional editing behavior on mount or extension changes. */
  bind?: (
    editor: EditorInstance, publish: (removed: boolean) => void, typing: ExtensionInput,
    schema: Schema, notify: () => void,
  ) => void;
  /** @internal This extension can resolve native selections outside a single text range. */
  ownSelection?: boolean;
  /** @internal Commands that need a particular selection to run. */
  buttonState?: (editor: EditorInstance | null, command: string, value?: unknown) => { disabled?: boolean; pressed?: boolean };
  /** @internal Image integration supplied by yurich/image. */
  image?: ImageSpec;
  blocks?: BlockSpec[];
  /** CSS properties allowed on blocks, with the values each may take */
  blockStyles?: Record<string, readonly string[]>;
  commands?: Record<string, CommandFn>;
  keyboardShortcuts?: Record<string, string>;
  isActive?: (editor: EditorInstance, command?: string, value?: unknown) => boolean;
};

export type CommandFn = (editor: EditorInstance, value?: unknown) => void;

export type MarkdownAdapter = {
  createMarkdownMethods: (document: {
    readonly ownerDocument: Document;
    replace: (fragment: DocumentFragment, options?: ReplaceDocumentOptions) => void;
    read: <T>(serialize: (root: HTMLElement | null, schema: Schema) => T) => T;
  }) => {
    setMarkdown: (source: string, options?: ReplaceDocumentOptions) => void;
    getMarkdown: () => string;
  };
};

export type EditorOptions = {
  extensions: Extension[];
  initialValue?: string;
  readOnly?: boolean;
  /** Convert typed formatting shortcuts for registered extensions. Defaults to true. */
  inputRules?: boolean;
  /** Link typed and pasted URLs when Link is registered. Defaults to true. */
  autoLink?: boolean;
  /** Maximum grapheme count for edits. Document loading preserves the source. */
  maxLength?: number;
  onChange?: (html: string) => void;
  onChangeJSON?: (json: DocumentJSON) => void;
  sanitize?: boolean;
  historyLimit?: number;
};

export type MarkdownEditorOptions = EditorOptions & {
  /** Enables Markdown methods. Read when the editor is created. */
  markdown: MarkdownAdapter;
};

export type EditorHistory = {
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
};

export type ReplaceDocumentOptions = { history?: boolean };

/** Pass the original snapshot back to the same editor before its content changes. */
export type EditorSelection = { readonly collapsed: boolean };

export type EditorInstance = {
  /** The editable element. Null until the editor is first mounted. */
  readonly el: HTMLElement | null;
  readonly extensions: Extension[];
  /** Increases whenever content, selection, or history changes */
  readonly revision: number;
  readonly history: EditorHistory;

  mount: (host: HTMLElement) => void;
  unmount: () => void;
  destroy: () => void;
  setOptions: (options: Partial<EditorOptions>) => void;
  subscribe: (listener: () => void) => () => void;

  execute: (command: string, value?: unknown) => void;
  isActive: (commandOrName: string, value?: unknown) => boolean;
  readonly isEditable: boolean;
  setEditable: (editable: boolean) => void;
  focus: () => void;
  getSelection: () => EditorSelection | null;
  /** @internal Check a saved toolbar selection without moving focus. */
  hasSelection: (selection: EditorSelection) => boolean;
  restoreSelection: (selection: EditorSelection | null) => boolean;
  getSelectedText: () => string;
  getSelectionRect: () => DOMRect | null;
  insertText: (text: string) => void;
  insertHTML: (html: string) => void;
  /** Replaces a non-collapsed selection with plain text. */
  replaceSelection: (text: string) => void;
  getText: () => string;
  getCharacterCount: () => number;
  getWordCount: () => number;
  isEmpty: () => boolean;
  clearContent: () => void;
  getHTML: () => string;
  getJSON: () => DocumentJSON;
  /** Replaces the whole document. `history: false` clears the undo history instead of adding a step. */
  setHTML: (html: string, options?: ReplaceDocumentOptions) => void;

  /** Runs a DOM edit, then normalizes the document, records history and reports the change */
  change: (edit: () => void) => void;
  toggleMark: (tag: string) => void;
  /** Validates attributes against the mark spec. With only a caret, inserts and marks `text`. */
  setMark: (tag: string, attrs?: Record<string, string>, text?: string) => void;
  removeMark: (tag: string) => void;
  isMarkActive: (tag: string) => boolean;
  /** @internal Share block targeting with the optional code highlighter. */
  selectedBlocks: () => HTMLElement[];
  setBlock: (tag: string) => void;
  toggleBlock: (tag: string) => void;
  isBlockActive: (tag: string) => boolean;
  toggleList: (tag: 'ol' | 'ul' | 'task') => void;
  isListActive: (tag: 'ol' | 'ul' | 'task') => boolean;
  setBlockStyle: (property: string, value: string) => void;
  getBlockStyle: (property: string) => string | null;
};

export type MarkdownEditorInstance = EditorInstance & ReturnType<MarkdownAdapter['createMarkdownMethods']>;

export type DocumentJSON = {
  type: 'doc';
  content: NodeJSON[];
};

export type NodeJSON = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: NodeJSON[];
  marks?: MarkJSON[];
  text?: string;
};

export type MarkJSON = {
  type: string;
  attrs?: Record<string, unknown>;
};

export type EditorContentProps = {
  className?: string;
  placeholder?: string;
  ariaLabel?: string;
  ariaDescribedBy?: string;
};
