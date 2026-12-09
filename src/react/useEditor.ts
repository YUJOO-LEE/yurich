import { useEffect, useState } from 'react';
import type { EditorInstance, EditorOptions, MarkdownEditorInstance, MarkdownEditorOptions } from '../core/types';
import { createEditor } from '../core/editor';

export function useEditor(options: MarkdownEditorOptions): MarkdownEditorInstance;
export function useEditor(options: EditorOptions): EditorInstance;
export function useEditor(options: EditorOptions | MarkdownEditorOptions): EditorInstance {
  const [editor] = useState(() => createEditor(options));
  const { extensions, onChange, onChangeJSON } = options;

  useEffect(() => {
    editor.setOptions({ extensions, onChange, onChangeJSON });
  });

  useEffect(() => () => editor.destroy(), [editor]);

  return editor;
}
