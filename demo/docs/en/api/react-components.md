# React components {#react-components}

Share an editor with `EditorProvider` and display its field with `EditorContent`.

## EditorProvider {#editor-provider}

`<EditorProvider editor={editor}>…</EditorProvider>`

Pass the result of `useEditor()` as `editor`. Children can access it with `useEditorContext()`.

<!-- example:editor-provider -->
```tsx
import { Bold, EditorContent, EditorProvider, useEditor } from 'yurich';

export function ArticleEditor() {
  const editor = useEditor({ extensions: [Bold] });
  return (
    <EditorProvider editor={editor}>
      <EditorContent ariaLabel="{{copy:editor}}" />
    </EditorProvider>
  );
}
```

## EditorContent {#editor-content}

`<EditorContent className="body" ariaLabel="{{copy:editor}}" />`

Remounting the field with the same instance preserves content and history. Register `Image` to paste or drop image files.

**`EditorContentProps`**

| Prop | Type | Description |
| --- | --- | --- |
| `className?` | `string` | CSS class for the field. |
| `ariaLabel?` | `string` | Accessible name of the field. |
| `ariaDescribedBy?` | `string` | ID of the element containing help text. |
| `placeholder?` | `string` | Hint displayed with CSS when empty. |

<!-- example:editor-content -->
```tsx
<EditorContent
  className="body"
  ariaLabel="{{copy:editor}}"
  placeholder="{{copy:paste}}"
/>
```

Use `placeholder` for a hint. The field exposes `aria-placeholder` and sets `data-empty` when it contains no text, images, tables or tasks. Show the hint with CSS.

```css
.body[data-empty]:not(:focus)::before {
  content: attr(aria-placeholder);
  float: inline-start;
  height: 0;
  pointer-events: none;
  color: #767676;
}
```

[Quick start](/yurich/#quick-start)
