# React hooks {#use-editor}

Import the hooks from `yurich` and call them at the top level of a React component.

## useEditor() {#use-editor-hook}

`useEditor(options: EditorOptions): EditorInstance`
`useEditor(options: MarkdownEditorOptions): MarkdownEditorInstance`

Returns the same editor instance for the lifetime of the component.

| Option | Type | Description |
| --- | --- | --- |
| `extensions` | `Extension[]` | Required list of extensions. |
| `initialValue?` | `string` | HTML read once at initialization. |
| [`readOnly?`](/yurich/api/editor-instance/#set-editable) | `boolean` | Disables editing and responds to changes. (Default `false`) |
| [`onChange?`](/yurich/api/events/#on-change) | `(html: string) => void` | Receives the updated HTML. |
| [`onChangeJSON?`](/yurich/api/events/#on-change-json) | `(json: DocumentJSON) => void` | Receives the updated document tree. |
| `sanitize?` | `boolean` | Filters HTML on output. (Default `true`) |
| `historyLimit?` | `number` | Maximum number of undo steps. (Default `100`) |
| [`markdown?`](/yurich/api/editor-instance/#get-markdown) | `typeof Markdown` | Enables Markdown import and export. |

<!-- example:use-editor-hook -->
```ts
import { Bold, useEditor } from 'yurich';

export function useArticleEditor(readOnly = false) {
  return useEditor({
    extensions: [Bold],
    readOnly,
    initialValue: {{html:intro}},
  });
}
```

## useEditorContext() {#use-editor-context}

`useEditorContext(): EditorInstance`

Returns the nearest `EditorProvider`’s editor. Throws outside a provider.

<!-- example:use-editor-context -->
```ts
function CharacterCount() {
  const editor = useEditorContext();
  return useEditorState(editor, e => e.getText().length);
}
```

## useEditorState() {#use-editor-state}

`useEditorState<T>(editor: EditorInstance, selector: (editor: EditorInstance) => T): T`

Re-renders the component when the selected value changes. Returning a fresh object each time causes extra renders.

<!-- example:use-editor-state -->
```ts
const empty = useEditorState(editor, e => e.isEmpty());
```

## useIsActive() {#use-is-active}

`useIsActive(editor: EditorInstance, commandOrName: string, value?: unknown): boolean`

Subscribes to a command or format for a toolbar button’s pressed state.

<!-- example:use-is-active -->
```ts
const bold = useIsActive(editor, 'toggleBold');
const h2 = useIsActive(editor, 'setHeading', 2);
```

## useCanUndo() {#use-can-undo}

`useCanUndo(editor: EditorInstance): boolean`

Subscribes to undo availability.

<!-- example:use-can-undo -->
```ts
const canUndo = useCanUndo(editor);
```

## useCanRedo() {#use-can-redo}

`useCanRedo(editor: EditorInstance): boolean`

Subscribes to redo availability.

<!-- example:use-can-redo -->
```ts
const canRedo = useCanRedo(editor);
```

[Connect React state](/yurich/features/react-state/)
