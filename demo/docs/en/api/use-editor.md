# React hooks {#use-editor}

Call hooks at the top level of a React component. Import `useToolbarButton` from `yurich/toolbar` and the other hooks from `yurich`.

## useEditor() {#use-editor-hook}

`useEditor(options: EditorOptions): EditorInstance`
`useEditor(options: MarkdownEditorOptions): MarkdownEditorInstance`

Returns the same editor instance for the lifetime of the component.

| Option | Type | Description |
| --- | --- | --- |
| `extensions` | `Extension[]` | Required list of extensions. |
| `initialValue?` | `string` | HTML read once at initialization. |
| [`readOnly?`](/yurich/api/editor-instance/#set-editable) | `boolean` | Disables editing and responds to changes. (Default `false`) |
| `inputRules?` | `boolean` | Enables typing shortcuts for registered extensions. `inputRules: false` keeps manual commands available. (Default `true`) |
| `autoLink?` | `boolean` | With `Link`, press Space or Enter after a URL, or paste it, to create a link. Paste a URL over a selection to link the selected text. (`true`) |
| [`maxLength?`](/yurich/api/content/#get-character-count) | `number` | Maximum characters per document. Unlimited by default. Paste inserts only the portion that fits. |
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
  return useEditorState(editor, e => e.getCharacterCount());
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

Subscribe to the active format when you need its value outside a toolbar button.

<!-- example:use-is-active -->
```ts
const bold = useIsActive(editor, 'toggleBold');
const h2 = useIsActive(editor, 'setHeading', 2);
```

## useToolbarButton() {#use-toolbar-button}

`useToolbarButton(editor: EditorInstance, command: string, value?: unknown)`
`useToolbarButton<E extends EditorInstance>(editor: E, action: (editor: E) => void, state?: (editor: E) => { disabled?: boolean, pressed?: boolean })`

Spread the returned props onto a `<button>`. The hook sets `type="button"`, disables the button while the editor is read-only or unmounted, preserves the selection and focuses the editor before running the command.

| Command | Button behavior |
| --- | --- |
| `toggleBold`, `setHeading` | Updates `aria-pressed` for the active format. This also works for toggles created with `mark()` and `block()`. |
| `clearFormatting` | Requires a selection. Like `pickImage`, this one-time action omits `aria-pressed`. |
| `removeLink` | Requires a link at the selection. |
| `updateImage`, `removeImage` | Requires a selected image. |
| `mergeCells`, `splitCell` | Enables merging for a rectangular selection of at least two cells and splitting for a merged cell. |

For a [custom button](/yurich/extensions/extension-object/), pass `action` and optionally `state`. Both receive the same editor. `action` runs after focus returns.

`state` can return `disabled` to prevent execution and `pressed` to set `aria-pressed`. Omit `pressed` for one-time actions. To manage focus yourself, use `editor.execute()` directly.

<!-- example:use-toolbar-button -->
```tsx
import type { EditorInstance } from 'yurich';
import { useToolbarButton } from 'yurich/toolbar';

export function BoldButton({ editor }: { editor: EditorInstance }) {
  const bold = useToolbarButton(editor, 'toggleBold');
  return <button {...bold}>{{copy:bold}}</button>;
}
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
