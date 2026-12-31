import { createElement, useEffect, useRef } from 'react';
import type { EditorContentProps } from '../core/types';
import { useEditorContext } from './EditorContext';

/** A place for the editor's own element. The element and its content outlive this component. */
export const EditorContent = ({ className, ariaLabel, ariaDescribedBy, placeholder }: EditorContentProps) => {
  const editor = useEditorContext();
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    editor.mount(host.current!);
    return editor.unmount;
  }, [editor]);

  useEffect(() => {
    const el = editor.el!;
    const setAttribute = (name: string, value?: string) => {
      if (value === undefined) el.removeAttribute(name);
      else el.setAttribute(name, value);
    };
    setAttribute('class', className);
    setAttribute('aria-label', ariaLabel);
    setAttribute('aria-describedby', ariaDescribedBy);
    setAttribute('aria-placeholder', placeholder);
    el.toggleAttribute('data-empty', !!placeholder && editor.isEmpty());
  }, [editor, className, ariaLabel, ariaDescribedBy, placeholder]);

  // eslint-disable-next-line react-hooks/refs -- createElement forwards the ref without reading host.current.
  return createElement('div', { ref: host, style: { display: 'contents' } });
};
