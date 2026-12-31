import { useEffect, useState } from 'react';
import {
  useEditor,
  EditorProvider,
  EditorContent,
  useEditorContext,
  useEditorState,
  useIsActive,
  useCanUndo,
  useCanRedo,
  mark,
  toHTML,
  toJSON,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading,
  OrderedList,
  UnorderedList,
  Link,
  Blockquote,
  Code,
  CodeBlock,
  TextAlign,
} from '../../src';
import type { EditorInstance, MarkdownEditorOptions, Extension, DocumentJSON } from '../../src';
import { Highlight, Callout, Mention } from './extensions';
import { inlineSuggestions, suggestions } from './suggestion-extensions';
import { Menu } from './suggestions';
import { Image } from '../../src/extensions/image';
import { useToolbarButton } from '../../src/react/toolbar/useToolbarButton';
import { Table } from '../../src/extensions/table';
import { TaskList } from '../../src/extensions/task-list';
import { CodeHighlight } from '../../src/extensions/code-highlight';

type Harness = {
  editors: Record<string, EditorInstance>;
  changes: Record<string, string[]>;
  jsonChanges: DocumentJSON[];
  commits: number;
  inlineCommits: number;
  extensions: Extension[];
  toHTML: typeof toHTML;
  toJSON: typeof toJSON;
  Image: typeof Image;
  Table: Extension;
  TaskList: Extension;
  CodeHighlight: Extension;
};

declare global {
  interface Window {
    harness: Harness;
  }
}

const suggest = location.search.includes('suggestions');
const inlineSearch = location.search.includes('inlineSearch');
const direct = suggest && location.search.includes('direct');
const customLink = location.search.includes('customLink');
const extensions: Extension[] = direct ? suggestions : [
  Bold, Italic, Underline, Strikethrough, Heading, OrderedList, UnorderedList,
  customLink ? mark({ name: 'link', tag: 'a' }) : Link,
  Blockquote, Code, CodeBlock, TextAlign, Highlight, Callout, ...(suggest ? suggestions : [Mention]),
  ...(location.search.includes('taskList') ? [TaskList] : []),
];

window.harness = {
  editors: {},
  changes: { a: [], b: [] },
  jsonChanges: [],
  commits: 0,
  inlineCommits: 0,
  extensions,
  toHTML,
  toJSON,
  Image, Table, TaskList, CodeHighlight,
};

const COMMANDS: [string, unknown?][] = [
  ['toggleBold'], ['toggleItalic'], ['toggleHighlight'],
  ['setHeading', 1], ['setHeading', 2], ['removeHeading'],
  ['toggleOrderedList'], ['toggleUnorderedList'], ['toggleBlockquote'],
  ['alignLeft'], ['alignCenter'], ['toggleTaskChecked'], ['toggleTaskList'], ['insertTable'],
];

function CommandButton({ command, value }: { command: string; value?: unknown }) {
  const editor = useEditorContext();
  const props = useToolbarButton(editor, command, value);
  return (
    <button {...props} data-command={value === undefined ? command : `${command}:${value}`}>
      {command}
    </button>
  );
}

function CustomButton() {
  const editor = useEditorContext();
  const action = useToolbarButton(editor, e => e.el!.dispatchEvent(new Event('toolbar-action')));
  return <button {...action} data-command="custom">custom</button>;
}

function SelectionButtons() {
  const editor = useEditorContext();
  const clear = useToolbarButton(editor, 'clearFormatting');
  const unlink = useToolbarButton(editor, 'removeLink');
  const selected = useToolbarButton(editor, e => e.execute('toggleBold'), e => ({
    disabled: !e.getSelectedText(),
    pressed: e.isActive('bold'),
  }));
  return (
    <>
      <button {...clear} data-command="clearFormatting">clear</button>
      <button {...unlink} data-command="removeLink">unlink</button>
      <button {...selected} data-command="selected">selected</button>
    </>
  );
}

function HistoryButtons({ editor }: { editor: EditorInstance }) {
  const canUndo = useCanUndo(editor);
  const canRedo = useCanRedo(editor);
  return (
    <>
      <button type="button" id="undo" disabled={!canUndo} onClick={() => editor.history.undo()}>undo</button>
      <button type="button" id="redo" disabled={!canRedo} onClick={() => editor.history.redo()}>redo</button>
    </>
  );
}

function ContentStatus() {
  const editor = useEditorContext();
  const empty = useEditorState(editor, e => e.isEmpty());
  const bold = useIsActive(editor, 'toggleBold');
  const content = useEditorState(editor, e => e.getHTML());
  return <output id="empty" data-bold={bold} data-content={content}>{String(empty)}</output>;
}

const readText = (editor: EditorInstance) => editor.getText();

function TextSwitcher({ a, b }: { a: EditorInstance; b: EditorInstance }) {
  const [editor, setEditor] = useState(a);
  const text = useEditorState(editor, readText);
  return <button id="switch-editor" onClick={() => setEditor(b)}>{text}</button>;
}

function LockOnMount() {
  const editor = useEditorContext();
  useEffect(() => editor.setEditable(false), [editor]);
  return null;
}

function InlineExtensionOwner() {
  // Bound a render loop so a regression can fail without crashing the harness.
  const editor = useEditor({
    extensions: window.harness.inlineCommits < 10
      ? [{ name: 'highlight', marks: [{ tag: 'mark', type: 'highlight' }] }]
      : [Highlight],
  });
  const revision = useEditorState(editor, e => e.revision);
  const status = useEditorState(editor, e => ({ empty: e.isEmpty() }));
  useEffect(() => {
    window.harness.inlineCommits++;
  });
  return (
    <EditorProvider editor={editor}>
      <EditorContent ariaLabel="Inline extension" />
      <button id="inline-revision" data-empty={status.empty} onClick={() => editor.setHTML('<p>edit</p>')}>{revision}</button>
    </EditorProvider>
  );
}

export function App({ markdown }: Partial<Pick<MarkdownEditorOptions, 'markdown'>>) {
  const [draft, setDraft] = useState('');
  const [listKey, setListKey] = useState(0);
  const [show, setShow] = useState(true);
  const [readOnly, setReadOnly] = useState(location.search.includes('readOnly'));
  const markdownOptions = markdown ? { markdown } : {};

  const a = useEditor({
    ...markdownOptions,
    extensions: inlineSearch ? inlineSuggestions(draft) : extensions,
    readOnly,
    initialValue: suggest ? '<p><br></p>' : '<p>Hello World</p>',
    onChange: html => {
      window.harness.changes.a.push(html);
      if (inlineSearch) setDraft(html);
    },
    onChangeJSON: json => window.harness.jsonChanges.push(json),
  });
  const b = useEditor({
    ...markdownOptions,
    extensions: [Bold],
    initialValue: '<p>second editor</p>',
    onChange: html => window.harness.changes.b.push(html),
  });

  useEffect(() => {
    window.harness.editors = { a, b };
  }, [a, b]);
  useEffect(() => {
    window.harness.commits++;
  });

  return (
    <>
      <EditorProvider editor={a}>
        {location.search.match(/readOnly|commandState/) && <ContentStatus />}
        <div id="toolbar-a">
          <CustomButton />
          {customLink && <CommandButton command="toggleLink" />}
          {location.search.includes('selectionButtons') && <SelectionButtons />}
          {COMMANDS.map(([command, value]) => (
            <CommandButton key={`${command}:${value}`} command={command} value={value} />
          ))}
        </div>
        {show && <EditorContent className="editor-a" ariaLabel="A" placeholder="Write here" />}
        {suggest && !direct && <Menu key={listKey} editor={a} />}
        {inlineSearch && <button id="reset-list" onClick={() => setListKey(key => key + 1)}>reset list</button>}
        {location.search.includes('lockOnMount') && <LockOnMount />}
      </EditorProvider>
      <HistoryButtons editor={a} />
      <button type="button" id="toggle" onClick={() => setShow(v => !v)}>toggle</button>
      <button type="button" id="read-only" onClick={() => setReadOnly(v => !v)}>read only</button>
      <EditorProvider editor={b}>
        <div id="toolbar-b">
          <CommandButton command="toggleBold" />
        </div>
        <EditorContent className="editor-b" ariaLabel="B" />
      </EditorProvider>
      <p id="outside">outside text</p>
      {location.search.includes('switchEditor') && <TextSwitcher a={a} b={b} />}
      {location.search.includes('inlineExtension') && <InlineExtensionOwner />}
    </>
  );
}
