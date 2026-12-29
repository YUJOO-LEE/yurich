# Editor {#editor-instance}

Use the instance returned by `useEditor()` to switch editing modes and read or replace a document.

## isEditable {#is-editable}

`editor.isEditable: boolean`

Returns `true` when editing is enabled. Use [useEditorState](/yurich/api/use-editor/#use-editor-state) for reactive controls.

<!-- example:is-editable -->
```ts
const disabled = !editor.isEditable;
```

## setEditable() {#set-editable}

`editor.setEditable(editable: boolean): void`

Pass `false` to block typing, paste, commands, undo and redo. Selection, copying and document loading remain available. Switching modes preserves history.

If you also pass `readOnly` to `useEditor`, re-rendering with the same value preserves the mode set by `setEditable()`. Changing `readOnly` sets the mode again.

<!-- example:set-editable -->
```ts
editor.setEditable(false);
```

## el {#el}

`editor.el: HTMLElement | null`

The editable DOM element, or `null` before the field first mounts.

<!-- example:el -->
```ts
editor.el?.scrollIntoView({ block: 'nearest' });
```

## extensions {#extensions}

`editor.extensions: Extension[]`

The registered extensions. Read each extension’s `name` to list the enabled formats.

<!-- example:extensions -->
```ts
const names = editor.extensions.map(ext => ext.name);
```

## getHTML() {#get-html}

`editor.getHTML(): string`

Returns the document as HTML. By default the schema filters tags and attributes.

<!-- example:get-html -->
```ts
const html = editor.getHTML();
```

## setHTML() {#set-html}

`editor.setHTML(html: string, options?: { history?: boolean }): void`

Replaces the whole document. Before the first mount it sets the initial content.

| Parameter | Type | Description |
| --- | --- | --- |
| `html` | `string` | HTML for the new document. |
| `options.history?` | `boolean` | The default (`true`) adds one undo step. Pass `false` to clear history. |

<!-- example:set-html -->
```ts
editor.setHTML({{html:intro}}, { history: false });
```

## getJSON() {#get-json}

`editor.getJSON(): DocumentJSON`

Returns a document tree. Read top-level blocks from `doc.content` and treat the object as immutable.

<!-- example:get-json -->
```ts
const doc = editor.getJSON();
const firstBlock = doc.content[0];
```

[DocumentJSON, NodeJSON, MarkJSON](/yurich/api/serializers/#document-json)

## getMarkdown() {#get-markdown}

`editor.getMarkdown(): string`

Register `Markdown` from `yurich/markdown` in `useEditor` to export the document as Markdown.

<!-- example:get-markdown -->
```ts
import { Bold, useEditor } from 'yurich';
import { Markdown } from 'yurich/markdown';

export function useMarkdownEditor() {
  const editor = useEditor({
    extensions: [Bold],
    markdown: Markdown,
  });
  return { editor, save: () => editor.getMarkdown() };
}
```

## setMarkdown() {#set-markdown}

`editor.setMarkdown(source: string, options?: { history?: boolean }): void`

Replaces the whole document when `Markdown` is enabled. Register `Bold` to keep the emphasis in this example.

| Parameter | Type | Description |
| --- | --- | --- |
| `source` | `string` | Markdown for the new document. |
| `options.history?` | `boolean` | The default (`true`) adds one undo step. Pass `false` to clear history. |

<!-- example:set-markdown -->
```ts
editor.setMarkdown('**Yurich**', { history: false });
editor.getHTML(); // <p><strong>Yurich</strong></p>
```

[Submit or restore HTML](/yurich/#save-and-restore-html) · [Editing rules and history](/yurich/features/history/)

## setOptions() {#set-options}

`editor.setOptions(options: Partial<EditorOptions>): void`

Updates the supplied options. To replace the current document, call `setHTML()`. Set `initialValue` and `historyLimit` when creating the editor.

<!-- example:set-options -->
```ts
editor.setOptions({ maxLength: 500 });
```

[EditorOptions](/yurich/api/use-editor/#use-editor-hook)

## mount() {#mount}

`editor.mount(host: HTMLElement): void`

React handles these calls through `EditorContent` and `useEditor`. Use them directly only with a custom host. Attaches the editable element to `host`.

## unmount() {#unmount}

`editor.unmount(): void`

Detaches the field and preserves content and history for remounting.

## destroy() {#destroy}

`editor.destroy(): void`

Cancels pending notifications and releases upload resources. `useEditor` runs it during cleanup.
