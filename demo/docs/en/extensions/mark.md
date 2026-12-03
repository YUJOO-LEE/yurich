# Create an inline format {#mark}

Use `mark()` to add a format to part of a line. Select **Yurich** and click **{{copy:highlight}}**. The selected word is wrapped in `<mark>`.

<!-- example:custom-mark -->
```tsx
import { mark, EditorContent, EditorProvider, useEditor, useIsActive } from 'yurich';

const Highlight = mark({ name: 'highlight', tag: 'mark', shortcut: 'Mod+Shift+H' });

export function HighlightEditor() {
  const editor = useEditor({
    extensions: [Highlight],
    initialValue: {{html:boldSample}},
  });
  const active = useIsActive(editor, 'toggleHighlight');

  return (
    <EditorProvider editor={editor}>
      <button
        type="button"
        aria-pressed={active}
        onMouseDown={event => event.preventDefault()}
        onClick={() => editor.execute('toggleHighlight')}
      >
        {{copy:highlight}}
      </button>
      <EditorContent ariaLabel="{{copy:editor}}" />
    </EditorProvider>
  );
}
```

## Result {#result}

In the HTML returned by `editor.getHTML()`, only **Yurich** is wrapped in `<mark>`.

```html
{{copy:highlightResult}}
```

Below is the text node for **Yurich** in the document tree returned by `editor.getJSON()`. Its `marks` array contains `highlight`, the format name registered with `mark()`.

```json
{
  "type": "text",
  "text": "Yurich",
  "marks": [{ "type": "highlight" }]
}
```

Use lowercase tag names. The mark factory accepts an `aliases` list for equivalent input tags.

[Verify an extension](/yurich/extensions/verify/)
