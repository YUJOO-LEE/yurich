const toggleComponent = (
  extension: string,
  command: string,
  button: string,
  sample: string,
) => [
  "import { EditorContent, EditorProvider, " + extension + ", useEditor, useIsActive } from 'yurich';",
  '',
  'export function ' + extension + 'Editor() {',
  '  const editor = useEditor({',
  '    extensions: [' + extension + '],',
  '    initialValue: {{html:' + sample + '}},',
  '  });',
  "  const active = useIsActive(editor, '" + command + "');",
  '',
  '  return (',
  '    <EditorProvider editor={editor}>',
  '      <button',
  '        type="button"',
  '        aria-pressed={active}',
  '        onMouseDown={event => event.preventDefault()}',
  "        onClick={() => editor.execute('" + command + "')}",
  '      >',
  '        {{copy:' + button + '}}',
  '      </button>',
  '      <EditorContent ariaLabel="{{copy:editor}}" />',
  '    </EditorProvider>',
  '  );',
  '}',
].join('\n');

export const featureGuides = {
  bold: toggleComponent('Bold', 'toggleBold', 'bold', 'boldSample'),
  italic: toggleComponent('Italic', 'toggleItalic', 'italic', 'italicSample'),
  underline: toggleComponent('Underline', 'toggleUnderline', 'underline', 'underlineSample'),
  strikethrough: toggleComponent('Strikethrough', 'toggleStrikethrough', 'strike', 'strikeSample'),
  code: toggleComponent('Code', 'toggleCode', 'inlineCode', 'inlineCodeSample'),
  link: `import { EditorContent, EditorProvider, Link, useEditor, useIsActive } from 'yurich';

export function LinkEditor() {
  const editor = useEditor({
    extensions: [Link],
    initialValue: {{html:linkSample}},
  });
  const active = useIsActive(editor, 'link');

  function addLink() {
    const href = window.prompt({{js:linkURL}}, 'https://example.com');
    if (href) editor.execute('setLink', { href });
  }

  return (
    <EditorProvider editor={editor}>
      <div role="group" aria-label="{{copy:link}}" onMouseDown={e => e.preventDefault()}>
        <button type="button" onClick={addLink}>
          {{copy:addLink}}
        </button>
        <button
          type="button"
          disabled={!active}
          onClick={() => editor.execute('removeLink')}
        >
          {{copy:removeLink}}
        </button>
      </div>
      <EditorContent ariaLabel="{{copy:editor}}" />
    </EditorProvider>
  );
}`,
  image: `import { EditorContent, EditorProvider, useEditor, useIsActive } from 'yurich';
import { Image } from 'yurich/image';

const image = Image.configure({
  allowSource: url => url.origin === location.origin,
});

export function ImageEditor() {
  const editor = useEditor({
    extensions: [image],
    initialValue: {{html:imageSample}},
  });
  const selected = useIsActive(editor, 'image');

  function insert() {
    editor.focus();
    editor.execute('insertImage', {
      src: new URL('/yurich/favicon.png', location.origin).href,
      alt: {{js:imageAlt}},
      width: 32,
    });
  }

  return (
    <EditorProvider editor={editor}>
      <div role="group" aria-label="{{copy:imageLabel}}" onMouseDown={e => e.preventDefault()}>
        <button type="button" onClick={insert}>
          {{copy:insertImage}}
        </button>
        <button
          type="button"
          disabled={!selected}
          onClick={() => editor.execute('updateImage', { width: 48, height: null })}
        >
          {{copy:resizeImage}}
        </button>
        <button
          type="button"
          disabled={!selected}
          onClick={() => editor.execute('removeImage')}
        >
          {{copy:removeImage}}
        </button>
        <button type="button" onClick={() => editor.execute('pickImage')}>
          {{copy:chooseImages}}
        </button>
      </div>
      <EditorContent ariaLabel="{{copy:editor}}" />
    </EditorProvider>
  );
}`,
  heading: `import { EditorContent, EditorProvider, Heading, useEditor, useIsActive } from 'yurich';

export function HeadingEditor() {
  const editor = useEditor({
    extensions: [Heading],
    initialValue: {{html:headingSample}} + {{html:paragraphSample}},
  });
  const isH2 = useIsActive(editor, 'setHeading', 2);

  return (
    <EditorProvider editor={editor}>
      <div role="group" aria-label="{{copy:headings}}" onMouseDown={e => e.preventDefault()}>
        <button
          type="button"
          aria-pressed={isH2}
          onClick={() => editor.execute('setHeading', 2)}
        >
          {{copy:headingTwo}}
        </button>
        <button type="button" onClick={() => editor.execute('removeHeading')}>
          {{copy:paragraph}}
        </button>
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
  blockquote: toggleComponent(
    'Blockquote', 'toggleBlockquote', 'quote', 'quoteSample',
  ),
  'code-block': toggleComponent(
    'CodeBlock', 'toggleCodeBlock', 'codeBlock', 'codeLine',
  ),
  'text-align': `import {
  EditorContent, EditorProvider, TextAlign, useEditor, useIsActive,
  type EditorInstance,
} from 'yurich';

const choices = [
  ['alignLeft', {{js:left}}],
  ['alignCenter', {{js:center}}],
  ['alignRight', {{js:right}}],
  ['alignJustify', {{js:justify}}],
] as const;

function AlignButton({ editor, command, label }: {
  editor: EditorInstance;
  command: (typeof choices)[number][0];
  label: string;
}) {
  const active = useIsActive(editor, command);

  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => editor.execute(command)}
    >
      {label}
    </button>
  );
}

export function AlignmentEditor() {
  const editor = useEditor({
    extensions: [TextAlign],
    initialValue: {{html:alignmentSample}},
  });

  return (
    <EditorProvider editor={editor}>
      <div role="group" aria-label="{{copy:alignment}}" onMouseDown={e => e.preventDefault()}>
        {choices.map(([command, label]) => (
          <AlignButton key={command} editor={editor} command={command} label={label} />
        ))}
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
