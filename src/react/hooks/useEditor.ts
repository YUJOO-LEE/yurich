import { useEffect, useRef, useState } from 'react';
import type { EditorInstance, EditorOptions, MarkdownEditorInstance, MarkdownEditorOptions } from '../../core/types';
import { createEditor } from '../../core/editor';

export function useEditor(options: MarkdownEditorOptions): MarkdownEditorInstance;
export function useEditor(options: EditorOptions): EditorInstance;
export function useEditor(options: EditorOptions | MarkdownEditorOptions): EditorInstance {
  const [editor] = useState(() => createEditor(options));
  const { extensions, onChange, onChangeJSON, readOnly, inputRules, autoLink, maxLength } = options;
  const previousReadOnly = useRef(readOnly);

  useEffect(() => {
    const next: Partial<EditorOptions> = { extensions, onChange, onChangeJSON, inputRules, autoLink, maxLength };
    if (readOnly !== previousReadOnly.current) {
      next.readOnly = previousReadOnly.current = readOnly;
    }
    editor.setOptions(next);
  }, [editor, extensions, onChange, onChangeJSON, readOnly, inputRules, autoLink, maxLength]);

  useEffect(() => editor.destroy, [editor]);

  return editor;
}
