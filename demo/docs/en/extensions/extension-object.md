# Define an extension {#extension-object}

Use an `Extension` object when a format needs attributes, multiple commands, or its own active state. This example stores a numeric identifier on a `<cite>` element.

Select **{{copy:citationTitle}}** and click **{{copy:citation}}**. The HTML output shows `<cite data-id="42">{{copy:citationTitle}}</cite>`. Click again to remove the formatting and keep the title.

<!-- example:citation -->
```tsx
import { EditorContent, EditorProvider, useEditor, type Extension } from 'yurich';
import { useToolbarButton } from 'yurich/toolbar';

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
  const citation = useToolbarButton(
    editor,
    e => {
      if (e.isActive('citation')) e.execute('removeCitation');
      else e.execute('setCitation', '42');
    },
    e => {
      const pressed = e.isActive('citation');
      return { pressed, disabled: !pressed && !e.getSelectedText() };
    },
  );

  return (
    <EditorProvider editor={editor}>
      <button {...citation}>{{copy:citation}}</button>
      <EditorContent ariaLabel="{{copy:editor}}" />
    </EditorProvider>
  );
}
```

The third argument to [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) sets the button state. Selecting text enables the button. Inside a citation, the button stays pressed and can remove the format even with just a caret.

[Verify an extension](/yurich/extensions/verify/)
