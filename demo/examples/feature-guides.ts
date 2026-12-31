const toggleComponent = (
  extension: string,
  command: string,
  button: string,
  sample: string,
) => `import { EditorContent, EditorProvider, ${extension}, useEditor } from 'yurich';
import { useToolbarButton } from 'yurich/toolbar';

export function ${extension}Editor() {
  const editor = useEditor({
    extensions: [${extension}],
    initialValue: {{html:${sample}}},
  });
  const button = useToolbarButton(editor, '${command}');

  return (
    <EditorProvider editor={editor}>
      <button {...button}>{{copy:${button}}}</button>
      <EditorContent ariaLabel="{{copy:editor}}" />
    </EditorProvider>
  );
}`;

export const featureGuides = {
  bold: toggleComponent('Bold', 'toggleBold', 'bold', 'boldSample'),
  italic: toggleComponent('Italic', 'toggleItalic', 'italic', 'italicSample'),
  underline: toggleComponent('Underline', 'toggleUnderline', 'underline', 'underlineSample'),
  strikethrough: toggleComponent('Strikethrough', 'toggleStrikethrough', 'strike', 'strikeSample'),
  code: toggleComponent('Code', 'toggleCode', 'inlineCode', 'inlineCodeSample'),
  link: `import { EditorContent, EditorProvider, Link, useEditor } from 'yurich';
import { useToolbarButton } from 'yurich/toolbar';

export function LinkEditor() {
  const editor = useEditor({
    extensions: [Link],
    initialValue: {{html:linkSample}},
  });

  const addLink = useToolbarButton(editor, () => {
    const href = window.prompt({{js:linkURL}}, 'https://example.com');
    if (href) editor.execute('setLink', { href });
  });
  const removeLink = useToolbarButton(editor, 'removeLink');

  return (
    <EditorProvider editor={editor}>
      <div role="group" aria-label="{{copy:link}}">
        <button {...addLink}>{{copy:addLink}}</button>
        <button {...removeLink}>{{copy:removeLink}}</button>
      </div>
      <EditorContent ariaLabel="{{copy:editor}}" />
    </EditorProvider>
  );
}`,
  image: `import { EditorContent, EditorProvider, useEditor } from 'yurich';
import { useToolbarButton } from 'yurich/toolbar';
import { Image } from 'yurich/image';

const image = Image.configure({
  allowSource: url => url.origin === location.origin,
});

export function ImageEditor() {
  const editor = useEditor({
    extensions: [image],
    initialValue: {{html:imageSample}},
  });
  const insert = useToolbarButton(editor, 'insertImage', {
    src: new URL('/yurich/favicon.png', location.origin).href,
    alt: {{js:imageAlt}},
    width: 32,
  });
  const resize = useToolbarButton(editor, 'updateImage', { width: 48, height: null });
  const remove = useToolbarButton(editor, 'removeImage');
  const pick = useToolbarButton(editor, 'pickImage');

  return (
    <EditorProvider editor={editor}>
      <div role="group" aria-label="{{copy:imageLabel}}">
        <button {...insert}>{{copy:insertImage}}</button>
        <button {...resize}>{{copy:resizeImage}}</button>
        <button {...remove}>{{copy:removeImage}}</button>
        <button {...pick}>{{copy:chooseImages}}</button>
      </div>
      <EditorContent ariaLabel="{{copy:editor}}" />
    </EditorProvider>
  );
}`,
  heading: `import { EditorContent, EditorProvider, Heading, useEditor } from 'yurich';
import { useToolbarButton } from 'yurich/toolbar';

export function HeadingEditor() {
  const editor = useEditor({
    extensions: [Heading],
    initialValue: {{html:headingSample}} + {{html:paragraphSample}},
  });
  const h2 = useToolbarButton(editor, 'setHeading', 2);
  const paragraph = useToolbarButton(editor, 'removeHeading');

  return (
    <EditorProvider editor={editor}>
      <div role="group" aria-label="{{copy:headings}}">
        <button {...h2}>{{copy:headingTwo}}</button>
        <button {...paragraph}>{{copy:paragraph}}</button>
      </div>
      <EditorContent ariaLabel="{{copy:editor}}" />
    </EditorProvider>
  );
}`,
  'ordered-list': toggleComponent(
    'OrderedList', 'toggleOrderedList', 'ordered', 'orderedSample',
  ),
  'unordered-list': toggleComponent(
    'UnorderedList', 'toggleUnorderedList', 'unordered', 'unorderedSample',
  ),
  'task-list': `import { EditorContent, EditorProvider, useEditor } from 'yurich';
import { useToolbarButton } from 'yurich/toolbar';
import { TaskList } from 'yurich/task-list';

export function ChecklistEditor() {
  const editor = useEditor({
    extensions: [TaskList],
    initialValue: {{js:taskSample}},
  });
  const checklist = useToolbarButton(editor, 'toggleTaskList');

  return (
    <EditorProvider editor={editor}>
      <button {...checklist}>{{copy:taskList}}</button>
      <EditorContent ariaLabel="{{copy:editor}}" />
    </EditorProvider>
  );
}`,
  table: `import { EditorContent, EditorProvider, useEditor } from 'yurich';
import { useToolbarButton } from 'yurich/toolbar';
import { Table } from 'yurich/table';

export function TableEditor() {
  const editor = useEditor({
    extensions: [Table],
    initialValue: {{js:tableSample}},
  });
  const insert = useToolbarButton(editor, 'insertTable');
  const addRow = useToolbarButton(editor, 'addRowAfter');
  const addColumn = useToolbarButton(editor, 'addColumnAfter');
  const merge = useToolbarButton(editor, 'mergeCells');
  const split = useToolbarButton(editor, 'splitCell');
  const remove = useToolbarButton(editor, 'deleteTable');

  return (
    <EditorProvider editor={editor}>
      <div role="group" aria-label="{{copy:table}}">
        <button {...insert}>{{copy:insertTable}}</button>
        <button {...addRow}>{{copy:addRow}}</button>
        <button {...addColumn}>{{copy:addColumn}}</button>
        <button {...merge}>{{copy:mergeCells}}</button>
        <button {...split}>{{copy:splitCell}}</button>
        <button {...remove}>{{copy:deleteTable}}</button>
      </div>
      <EditorContent ariaLabel="{{copy:editor}}" />
    </EditorProvider>
  );
}`,
  'code-highlight': `import { EditorContent, EditorProvider, useEditor } from 'yurich';
import { useToolbarButton } from 'yurich/toolbar';
import { CodeHighlight } from 'yurich/code-highlight';

export function CodeEditor() {
  const editor = useEditor({
    extensions: [CodeHighlight],
    initialValue: {{js:syntaxSample}},
  });
  const typescript = useToolbarButton(editor, 'setCodeLanguage', 'ts');
  const codeBlock = useToolbarButton(editor, 'toggleCodeBlock');

  return (
    <EditorProvider editor={editor}>
      <div role="group" aria-label="{{copy:syntax}}">
        <button {...typescript}>TypeScript</button>
        <button {...codeBlock}>{{copy:codeBlock}}</button>
      </div>
      <EditorContent ariaLabel="{{copy:editor}}" />
    </EditorProvider>
  );
}`,
  blockquote: toggleComponent(
    'Blockquote', 'toggleBlockquote', 'quote', 'quoteSample',
  ),
  'code-block': toggleComponent(
    'CodeBlock', 'toggleCodeBlock', 'codeBlock', 'codeLine',
  ),
  'text-align': `import { EditorContent, EditorProvider, TextAlign, useEditor } from 'yurich';
import { useToolbarButton } from 'yurich/toolbar';

export function AlignmentEditor() {
  const editor = useEditor({
    extensions: [TextAlign],
    initialValue: {{html:alignmentSample}},
  });
  const left = useToolbarButton(editor, 'alignLeft');
  const center = useToolbarButton(editor, 'alignCenter');
  const right = useToolbarButton(editor, 'alignRight');
  const justify = useToolbarButton(editor, 'alignJustify');

  return (
    <EditorProvider editor={editor}>
      <div role="group" aria-label="{{copy:alignment}}">
        <button {...left}>{{copy:left}}</button>
        <button {...center}>{{copy:center}}</button>
        <button {...right}>{{copy:right}}</button>
        <button {...justify}>{{copy:justify}}</button>
      </div>
      <EditorContent ariaLabel="{{copy:editor}}" />
    </EditorProvider>
  );
}`,
  history: `import { EditorContent, EditorProvider, useCanRedo, useCanUndo, useEditor } from 'yurich';

export function HistoryEditor() {
  const editor = useEditor({
    extensions: [],
    initialValue: {{html:historySample}},
    historyLimit: 50,
  });
  const canUndo = useCanUndo(editor);
  const canRedo = useCanRedo(editor);

  return (
    <EditorProvider editor={editor}>
      <div role="group" aria-label="{{copy:history}}">
        <button type="button" disabled={!canUndo} onClick={() => editor.history.undo()}>
          {{copy:undo}}
        </button>
        <button type="button" disabled={!canRedo} onClick={() => editor.history.redo()}>
          {{copy:redo}}
        </button>
      </div>
      <EditorContent ariaLabel="{{copy:editor}}" />
    </EditorProvider>
  );
}`,
  clipboard: `import { Bold, Code, EditorContent, EditorProvider, Heading, Link, useEditor } from 'yurich';

export function ClipboardEditor() {
  const editor = useEditor({ extensions: [Bold, Code, Heading, Link] });

  return (
    <EditorProvider editor={editor}>
      <EditorContent ariaLabel="{{copy:paste}}" placeholder="{{copy:paste}}" />
    </EditorProvider>
  );
}`,
  ime: `import { useState } from 'react';
import { EditorContent, EditorProvider, useEditor } from 'yurich';

export function CompositionEditor() {
  const [previewHTML, setPreviewHTML] = useState('');
  const editor = useEditor({ extensions: [], onChange: setPreviewHTML });

  return (
    <EditorProvider editor={editor}>
      <EditorContent ariaLabel="{{copy:editor}}" placeholder="{{copy:editor}}" />
      <pre aria-label="HTML">{previewHTML}</pre>
    </EditorProvider>
  );
}`,
  suggestion: `import {
  Blockquote, EditorContent, EditorProvider, Heading, useEditor,
} from 'yurich';
import {
  Mention, SlashCommands, Suggestion, SuggestionList,
} from 'yurich/suggestion';

const extensions = [
  Heading, Blockquote,
  Mention.configure({
    items: [{ id: '42', label: {{js:person}} }, { id: '7', label: 'John Smith' }],
  }),
  SlashCommands({
    items: [
      { label: {{js:headingTwo}}, command: 'setHeading', value: 2 },
      { label: {{js:quote}}, command: 'toggleBlockquote' },
    ],
  }),
  Suggestion({
    trigger: ':',
    items: [{ label: '👋' }, { label: '🎉' }],
    onSelect: (editor, item) => editor.insertText(item.label),
  }),
];

export function SuggestionEditor() {
  const editor = useEditor({ extensions });
  return (
    <EditorProvider editor={editor}>
      <EditorContent ariaLabel="{{copy:editor}}" placeholder="@   /   :" />
      <SuggestionList editor={editor} ariaLabel="{{copy:suggestions}}" />
    </EditorProvider>
  );
}`,
  'html-and-json': `import {
  Bold, EditorContent, EditorProvider, useEditor, type DocumentJSON,
} from 'yurich';

export function ExportEditor({ onSave }: {
  onSave: (draft: { html: string; json: DocumentJSON }) => void;
}) {
  const editor = useEditor({
    extensions: [Bold],
    initialValue: {{js:exportResult}},
  });

  return (
    <EditorProvider editor={editor}>
      <EditorContent ariaLabel="{{copy:editor}}" />
      <button type="button" onClick={() => onSave({
        html: editor.getHTML(),
        json: editor.getJSON(),
      })}>
        {{copy:export}}
      </button>
    </EditorProvider>
  );
}`,
  'react-state': `import { EditorContent, EditorProvider, useEditor, useEditorState } from 'yurich';

export function CountedEditor() {
  const editor = useEditor({
    extensions: [],
    initialValue: {{html:stateSample}},
  });
  const length = useEditorState(editor, e => e.getCharacterCount());

  return (
    <EditorProvider editor={editor}>
      <EditorContent ariaLabel="{{copy:editor}}" />
      <p>{{copy:length}} {length}</p>
    </EditorProvider>
  );
}`,
};

export type FeatureGuide = keyof typeof featureGuides;
export const guideIds = Object.keys(featureGuides) as FeatureGuide[];
