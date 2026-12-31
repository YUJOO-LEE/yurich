import { test, expect } from '@playwright/test';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import {
  useEditor, EditorProvider, EditorContent, useEditorContext, useIsActive, useCanUndo, Bold,
} from '../../src';
import { CodeHighlight } from '../../src/extensions/code-highlight';
import { Table } from '../../src/extensions/table';
import { TaskList } from '../../src/extensions/task-list';
import { useToolbarButton } from '../../src/react/toolbar/useToolbarButton';

const Button = () => {
  const editor = useEditorContext();
  const bold = useToolbarButton(editor, 'toggleBold');
  const merge = useToolbarButton(editor, 'mergeCells');
  expect(merge.disabled).toBe(true);
  expect(merge['aria-pressed']).toBeUndefined();
  expect(bold['aria-pressed']).toBe(useIsActive(editor, 'toggleBold'));
  expect(useCanUndo(editor)).toBe(false);
  return createElement('button', bold, 'B');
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
  expect(markup).toContain('disabled=""');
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
