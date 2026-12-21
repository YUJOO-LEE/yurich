import { createContext, useContext } from 'react';
import type { EditorInstance } from '../core/types';

export const EditorContext = /* @__PURE__ */ createContext<EditorInstance | null>(null);

export const useEditorContext = (): EditorInstance => {
  const ctx = useContext(EditorContext);
  if (!ctx) throw new Error('EditorProvider required');
  return ctx;
};
