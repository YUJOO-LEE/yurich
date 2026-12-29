# Define an extension {#extension-object}

Use an `Extension` object when a format needs attributes, multiple commands, or its own active state. This example stores a numeric identifier on a `<cite>` element.

Select **{{copy:citationTitle}}** and click **{{copy:citation}}**. The HTML output shows `<cite data-id="42">{{copy:citationTitle}}</cite>`. Click again to remove the formatting and keep the title.

<!-- example:citation -->
```tsx
import { EditorContent, EditorProvider, useEditor, useIsActive, type Extension } from 'yurich';

export const Citation: Extension = {
  name: 'citation',
  marks: [{
    tag: 'cite',
    type: 'citation',
    attrs: {
      'data-id': value => value && /^\d+$/.test(value) ? value : null,
    },
  }],
  commands: {
    setCitation(editor, value) {
      if (typeof value === 'string' && /^\d+$/.test(value)) {
        editor.setMark('cite', { 'data-id': value });
      }
    },
    removeCitation(editor) {
      editor.removeMark('cite');
    },
  },
  isActive: editor => editor.isMarkActive('cite'),
};

export function CitationEditor() {
  const editor = useEditor({
    extensions: [Citation],
    initialValue: {{html:citationSample}},
  });
  const active = useIsActive(editor, 'citation');

  return (
    <EditorProvider editor={editor}>
      <button
        type="button"
        aria-pressed={active}
        onMouseDown={event => event.preventDefault()}
        onClick={() => active ? editor.execute('removeCitation') : editor.execute('setCitation', '42')}
      >
        {{copy:citation}}
      </button>
      <EditorContent ariaLabel="{{copy:editor}}" />
    </EditorProvider>
  );
}
```

Register `Citation` in the editor’s extension list. Select text, then call `editor.execute('setCitation', '42')` and check the result with `editor.getHTML()`. Use `useIsActive(editor, 'citation')` to reflect the selection in the toolbar.

[Verify an extension](/yurich/extensions/verify/)
