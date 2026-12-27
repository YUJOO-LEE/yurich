import type { ReactNode } from 'react';
import type { EditorInstance } from '../core/types';
import { EditorContext } from './EditorContext';

type EditorProviderProps = {
  editor: EditorInstance;
  children: ReactNode;
};

export const EditorProvider = ({ editor, children }: EditorProviderProps) =>
  <EditorContext.Provider value={editor}>{children}</EditorContext.Provider>;
