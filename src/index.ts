export { useEditor } from './react/hooks/useEditor';
export { EditorProvider } from './react/EditorProvider';
export { EditorContent } from './react/EditorContent';
export { useEditorContext } from './react/EditorContext';
export { useEditorState, useIsActive, useCanUndo, useCanRedo } from './react/hooks/state';

export { mark, block } from './extensions/factories';
export { Bold, Italic, Underline, Strikethrough, Code } from './extensions/built-in/marks';
export { Heading, OrderedList, UnorderedList, Blockquote, CodeBlock, TextAlign } from './extensions/built-in/blocks';
export { Link } from './extensions/built-in/link';

export { toHTML, toJSON } from './core/document/serialize';

export type {
  Extension,
  MarkSpec,
  BlockSpec,
  AttributeRule,
  CommandFn,
  EditorInstance,
  EditorSelection,
  EditorHistory,
  EditorOptions,
  MarkdownEditorOptions,
  MarkdownEditorInstance,
  DocumentJSON,
  NodeJSON,
  MarkJSON,
  EditorContentProps,
} from './core/types';
