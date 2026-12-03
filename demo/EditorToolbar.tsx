import * as glyph from 'lucide-static';
import { useCanRedo, useCanUndo, useEditorContext, useIsActive, type EditorInstance } from '../src';
import type { exampleCopy } from './example-copy';

type DemoCopy = ReturnType<typeof exampleCopy>;

type FormattingControl = {
  command: string;
  label: keyof DemoCopy;
  icon: string;
  value?: number;
};

const formattingGroups: readonly {
  label: keyof DemoCopy;
  controls: readonly FormattingControl[];
  includeLink?: true;
}[] = [
  {
    label: 'inline',
    includeLink: true,
    controls: [
      { command: 'toggleBold', label: 'bold', icon: glyph.Bold },
      { command: 'toggleItalic', label: 'italic', icon: glyph.Italic },
      { command: 'toggleUnderline', label: 'underline', icon: glyph.Underline },
      { command: 'toggleStrikethrough', label: 'strike', icon: glyph.Strikethrough },
      { command: 'toggleHighlight', label: 'highlight', icon: glyph.Highlighter },
    ],
  },
  {
    label: 'headings',
    controls: [
      { command: 'setHeading', value: 1, label: 'heading', icon: glyph.Heading1 },
      { command: 'setHeading', value: 2, label: 'heading', icon: glyph.Heading2 },
      { command: 'setHeading', value: 3, label: 'heading', icon: glyph.Heading3 },
      { command: 'removeHeading', label: 'paragraph', icon: glyph.Pilcrow },
    ],
  },
  {
    label: 'lists',
    controls: [
      { command: 'toggleOrderedList', label: 'ordered', icon: glyph.ListOrdered },
      { command: 'toggleUnorderedList', label: 'unordered', icon: glyph.List },
      { command: 'toggleBlockquote', label: 'quote', icon: glyph.Quote },
    ],
  },
  {
    label: 'inlineCode',
    controls: [
      { command: 'toggleCode', label: 'inlineCode', icon: glyph.Code },
      { command: 'toggleCodeBlock', label: 'codeBlock', icon: glyph.SquareCode },
    ],
  },
  {
    label: 'alignment',
    controls: [
      { command: 'alignLeft', label: 'left', icon: glyph.AlignLeft },
      { command: 'alignCenter', label: 'center', icon: glyph.AlignCenter },
      { command: 'alignRight', label: 'right', icon: glyph.AlignRight },
    ],
  },
];

export function Icon({ svg }: { svg: string }) {
  return <span className="ui-icon" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;
}

function ToolbarButton({
  icon,
  command,
  commandValue,
  label,
}: {
  icon: string;
  command: string;
  commandValue?: unknown;
  label: string;
}) {
  const editor = useEditorContext();
  const active = useIsActive(editor, command, commandValue);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      title={label}
      onMouseDown={e => e.preventDefault()}
      onClick={() => editor.execute(command, commandValue)}
    >
      <Icon svg={icon} />
    </button>
  );
}

function LinkButton({ copy }: { copy: DemoCopy }) {
  const editor = useEditorContext();
  const active = useIsActive(editor, 'link');

  const handleClick = () => {
    if (active) {
      editor.execute('removeLink');
    } else {
      const href = prompt(copy.linkURL);
      if (href) {
        editor.execute('setLink', { href });
      }
    }
  };

  return (
    <button
      type="button"
      onMouseDown={e => e.preventDefault()}
      onClick={handleClick}
      aria-pressed={active}
      aria-label={copy.link}
      title={copy.link}
    >
      <Icon svg={glyph.Link} />
    </button>
  );
}

export function HistoryButtons({ editor, copy }: { editor: EditorInstance; copy: DemoCopy }) {
  const canUndo = useCanUndo(editor);
  const canRedo = useCanRedo(editor);

  return (
    <>
      <button type="button" title={copy.undo} aria-label={copy.undo} onClick={() => editor.history.undo()} disabled={!canUndo}>
        <Icon svg={glyph.Undo2} />
      </button>
      <button type="button" title={copy.redo} aria-label={copy.redo} onClick={() => editor.history.redo()} disabled={!canRedo}>
        <Icon svg={glyph.Redo2} />
      </button>
    </>
  );
}

export function EditorToolbar({ copy }: { copy: DemoCopy }) {
  return (
    <div role="toolbar" aria-label={copy.formatting} aria-orientation="horizontal">
      {formattingGroups.map(group => (
        <div key={group.label} className="demo-tools" role="group" aria-label={copy[group.label]}>
          {group.controls.map(({ command, icon, label, value }) => (
            <ToolbarButton
              key={command + ':' + (value ?? '')}
              command={command}
              commandValue={value}
              label={value === undefined ? copy[label] : copy[label] + ' ' + value}
              icon={icon}
            />
          ))}
          {group.includeLink && <LinkButton copy={copy} />}
        </div>
      ))}
    </div>
  );
}
