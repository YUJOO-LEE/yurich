import { useState } from 'react';
import * as glyph from 'lucide-static';
import {
  useEditor,
  EditorProvider,
  EditorContent,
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
  mark,
} from '../src';
import { exampleCopy } from './example-copy';
import type { Locale } from './locales';
import { EditorToolbar, HistoryButtons, Icon } from './EditorToolbar';
import './demo.css';

const Highlight = mark({ name: 'highlight', tag: 'mark' });
type OutputFormat = 'HTML' | 'JSON';

const outputs = [
  { format: 'HTML', icon: glyph.Code },
  { format: 'JSON', icon: glyph.Braces },
] as const;

export function App({ locale }: { locale: Locale }) {
  const copy = exampleCopy(locale);
  const [format, setFormat] = useState<OutputFormat | null>(null);
  const [output, setOutput] = useState('');
  const editor = useEditor({
    extensions: [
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
      Highlight,
    ],
    initialValue: [
      `<h2>${copy.demoTitle}</h2>`,
      `<p><strong>${copy.demoBold}</strong> <em>${copy.demoItalic}</em></p>`,
      `<ul><li>${copy.demoLinkLead}<a href="https://leeyujoo.com/yurich/features/">${copy.demoLink}</a></li>`,
      `<li><code>npm test</code>${copy.demoCodeTail}</li></ul>`,
    ].join(''),
    onChange: format === 'HTML' ? setOutput : undefined,
    onChangeJSON: format === 'JSON' ? json => setOutput(JSON.stringify(json, null, 2)) : undefined,
  });

  function showOutput(next: OutputFormat) {
    if (format === next) {
      setFormat(null);
      return;
    }
    setOutput(next === 'HTML' ? editor.getHTML() : JSON.stringify(editor.getJSON(), null, 2));
    setFormat(next);
  }

  return (
    <div className="demo-container">
      <EditorProvider editor={editor}>
        <div className="demo-toolbar-wrapper">
          <EditorToolbar copy={copy} />
        </div>
        <div className={'demo-workspace' + (format ? ' demo-workspace-split' : '')}>
          <EditorContent className="demo-editor" ariaLabel={copy.editor} />
          {format && <pre className="demo-output" aria-label={format} tabIndex={0}>{output}</pre>}
        </div>
      </EditorProvider>
      <div className="demo-actions">
        <div className="demo-history" role="group" aria-label={copy.history}>
          <HistoryButtons editor={editor} copy={copy} />
        </div>
        <div className="demo-output-actions" role="group" aria-label={copy.formats}>
          {outputs.map(({ format: value, icon }) => (
            <button key={value} type="button" aria-pressed={format === value} onClick={() => showOutput(value)}>
              <Icon svg={icon} /> {value}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
