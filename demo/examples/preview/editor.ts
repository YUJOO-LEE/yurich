import { Children, createContext, createElement, isValidElement, useContext, useEffect, type ComponentProps } from 'react';
import { createPortal } from 'react-dom';
import { EditorContent, EditorProvider as YurichProvider, useEditor as useYurichEditor, type EditorOptions } from '../../../src';

export * from '../../../src';

export const ExampleDocumentContext = createContext<((html: string) => void) | null>(null);
export const ExampleToolbarContext = createContext<HTMLElement | null>(null);

export function EditorProvider({ editor, children }: ComponentProps<typeof YurichProvider>) {
  const toolbar = useContext(ExampleToolbarContext);
  const items = Children.toArray(children);
  const contentIndex = items.findIndex(item => isValidElement(item) && item.type === EditorContent);

  if (!toolbar || contentIndex < 1) return createElement(YurichProvider, { editor, children });

  return createElement(YurichProvider, {
    editor,
    children: [createPortal(items.slice(0, contentIndex), toolbar, 'toolbar'), ...items.slice(contentIndex)],
  });
}

export function useEditor(options: EditorOptions) {
  const publish = useContext(ExampleDocumentContext);
  const editor = useYurichEditor({
    ...options,
    sanitize: true,
    onChange(html) {
      publish?.(html);
      options.onChange?.(html);
    },
  });

  useEffect(() => {
    publish?.(editor.getHTML());
  }, [editor, publish]);

  return editor;
}
