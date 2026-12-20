import { useEffect, useRef } from 'react';
import type { EditorContentProps } from '../core/types';
import { useEditorContext } from './EditorContext';

const setAttribute = (el: HTMLElement, name: string, value: string | undefined): void => {
  if (value === undefined) el.removeAttribute(name);
  else el.setAttribute(name, value);
};

/** A place for the editor's own element. The element and its content outlive this component. */
export const EditorContent = ({ className, ariaLabel, ariaDescribedBy, placeholder }: EditorContentProps) => {
  const editor = useEditorContext();
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!hostRef.current) return;
    editor.mount(hostRef.current);
    return () => editor.unmount();
  }, [editor]);

  useEffect(() => {
    const el = editor.el;
    if (!el) return;
    setAttribute(el, 'class', className);
    setAttribute(el, 'aria-label', ariaLabel);
    setAttribute(el, 'aria-describedby', ariaDescribedBy);
    setAttribute(el, 'aria-placeholder', placeholder);
    const update = () => el.toggleAttribute('data-empty', !!placeholder && editor.isEmpty());
    update();
    if (placeholder) return editor.subscribe(update);
  }, [editor, className, ariaLabel, ariaDescribedBy, placeholder]);

  return <div ref={hostRef} style={{ display: 'contents' }} />;
};

EditorContent.displayName = 'EditorContent';
