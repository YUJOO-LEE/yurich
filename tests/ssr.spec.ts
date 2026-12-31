import { test, expect } from '@playwright/test';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import {
  useEditor, EditorProvider, EditorContent, useEditorContext, useIsActive, useCanUndo, Bold,
} from '../src';
import { CodeHighlight } from '../src/code-highlight';
import { Table } from '../src/table';
import { TaskList } from '../src/task-list';

const Button = () => {
  const editor = useEditorContext();
  const active = useIsActive(editor, 'toggleBold');
  const canUndo = useCanUndo(editor);
  return createElement('button', { 'aria-pressed': active, disabled: !canUndo }, 'B');
};

const App = () => {
  const editor = useEditor({ extensions: [Bold, TaskList, Table, CodeHighlight], initialValue: '<p>hi</p>' });
  expect(editor.isActive('toggleTaskChecked')).toBe(false);
  expect(editor.isActive('mergeCells')).toBe(false);
  return createElement(EditorProvider, { editor, children: [
    createElement(Button, { key: 'button' }),
    createElement(EditorContent, { key: 'content', className: 'editor' }),
  ] });
};

test('renders on the server without a DOM', () => {
  const markup = renderToString(createElement(App));
  expect(markup).toContain('aria-pressed="false"');
});

test('app-owned Markdown metadata does not enable the optional methods', () => {
  const options = { extensions: [Bold], markdown: () => { throw new Error('App metadata was invoked'); } };
  const AppWithMetadata = () => {
    const editor = useEditor(options);
    expect('getMarkdown' in editor).toBe(false);
    return null;
  };
  renderToString(createElement(AppWithMetadata));
});
