# Create a custom block {#block}

Use `block()` to format an entire paragraph. Put the caret inside the paragraph and click **{{copy:callout}}**. The paragraph becomes an `<aside>` block.

<!-- example:custom-block -->
```tsx
import { block, EditorContent, EditorProvider, useEditor, useIsActive } from 'yurich';

const Callout = block({ name: 'callout', tag: 'aside' });

export function CalloutEditor() {
  const editor = useEditor({
    extensions: [Callout],
    initialValue: {{html:calloutSample}},
  });
  const active = useIsActive(editor, 'toggleCallout');

  return (
    <EditorProvider editor={editor}>
      <button
        type="button"
        aria-pressed={active}
        onMouseDown={event => event.preventDefault()}
        onClick={() => editor.execute('toggleCallout')}
      >
        {{copy:callout}}
      </button>
      <EditorContent ariaLabel="{{copy:editor}}" />
    </EditorProvider>
  );
}
```

## Result {#result}

In the HTML returned by `editor.getHTML()`, the whole paragraph is an `<aside>` block.

```html
{{copy:calloutResult}}
```

Below is the first block in the document returned by `editor.getJSON()`. Its `type` is `callout`, the name registered with `block()`.

```json
{
  "type": "callout",
  "content": [
    { "type": "text", "text": {{js:calloutSample}} }
  ]
}
```

[Verify an extension](/yurich/extensions/verify/)
