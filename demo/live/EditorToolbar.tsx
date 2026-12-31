import * as glyph from 'lucide-static';
import { useCanRedo, useCanUndo, useEditorContext, useIsActive, type EditorInstance } from '../../src';
import { useToolbarButton } from '../../src/toolbar';
import type { EditorCopy } from '../i18n/editor';

export function Icon({ svg }: { svg: string }) {
  return <span className="ui-icon" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;
}

function ToolbarButton({
  icon,
  command,
  value,
  label,
}: {
  icon: string;
  command: string;
  value?: number;
  label: string;
}) {
  const editor = useEditorContext();
  const button = useToolbarButton(editor, command, value);

  return (
    <button {...button} aria-label={label} title={label}>
      <Icon svg={icon} />
    </button>
  );
}

function LinkButton({ copy }: { copy: EditorCopy }) {
  const editor = useEditorContext();
  const active = useIsActive(editor, 'link');

  const button = useToolbarButton(editor, () => {
    if (editor.isActive('link')) return editor.execute('removeLink');
    const href = prompt(copy.linkURL);
    if (href) editor.execute('setLink', { href });
  });

  return (
    <button {...button} aria-pressed={active} aria-label={copy.link} title={copy.link}>
      <Icon svg={glyph.Link} />
    </button>
  );
}

export function HistoryButtons({ editor, copy }: { editor: EditorInstance; copy: EditorCopy }) {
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

export function EditorToolbar({ copy }: { copy: EditorCopy }) {
  return (
    <div role="toolbar" aria-label={copy.formatting} aria-orientation="horizontal">
      <div className="demo-tools" role="group" aria-label={copy.inline}>
        <ToolbarButton command="toggleBold" label={copy.bold} icon={glyph.Bold} />
        <ToolbarButton command="toggleItalic" label={copy.italic} icon={glyph.Italic} />
        <ToolbarButton command="toggleUnderline" label={copy.underline} icon={glyph.Underline} />
        <ToolbarButton command="toggleStrikethrough" label={copy.strike} icon={glyph.Strikethrough} />
        <ToolbarButton command="toggleHighlight" label={copy.highlight} icon={glyph.Highlighter} />
        <LinkButton copy={copy} />
      </div>
      <div className="demo-tools" role="group" aria-label={copy.headings}>
        <ToolbarButton command="setHeading" value={1} label={copy.heading + ' 1'} icon={glyph.Heading1} />
        <ToolbarButton command="setHeading" value={2} label={copy.heading + ' 2'} icon={glyph.Heading2} />
        <ToolbarButton command="setHeading" value={3} label={copy.heading + ' 3'} icon={glyph.Heading3} />
        <ToolbarButton command="removeHeading" label={copy.paragraph} icon={glyph.Pilcrow} />
      </div>
      <div className="demo-tools" role="group" aria-label={copy.lists}>
        <ToolbarButton command="toggleOrderedList" label={copy.ordered} icon={glyph.ListOrdered} />
        <ToolbarButton command="toggleUnorderedList" label={copy.unordered} icon={glyph.List} />
        <ToolbarButton command="toggleBlockquote" label={copy.quote} icon={glyph.Quote} />
      </div>
      <div className="demo-tools" role="group" aria-label={copy.inlineCode}>
        <ToolbarButton command="toggleCode" label={copy.inlineCode} icon={glyph.Code} />
        <ToolbarButton command="toggleCodeBlock" label={copy.codeBlock} icon={glyph.SquareCode} />
      </div>
      <div className="demo-tools" role="group" aria-label={copy.alignment}>
        <ToolbarButton command="alignLeft" label={copy.left} icon={glyph.AlignLeft} />
        <ToolbarButton command="alignCenter" label={copy.center} icon={glyph.AlignCenter} />
        <ToolbarButton command="alignRight" label={copy.right} icon={glyph.AlignRight} />
      </div>
    </div>
  );
}
