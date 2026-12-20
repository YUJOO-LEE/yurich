# Selection {#selection}

Save a selection before opening a dialog and resume editing at the same position when it closes.

## getSelection() {#get-selection}

`editor.getSelection(): EditorSelection | null`

Captures the current caret or range. Pass the original object to `restoreSelection()`.

| Return value | Description |
| --- | --- |
| `EditorSelection` | The current selection. `collapsed` is `true` for a caret. |
| `null` | The selection is outside the editor or composition is in progress. |

<!-- example:get-selection -->
```ts
const saved = editor.getSelection();
const isCaret = saved?.collapsed;
```

## restoreSelection() {#restore-selection}

`editor.restoreSelection(saved: EditorSelection | null): boolean`

Restores focus and selection direction. Returns `true` on success or `false` if the document changed or composition is in progress.

| Parameter | Type | Description |
| --- | --- | --- |
| `saved` | `EditorSelection \| null` | The original object from `getSelection()` in this editor. `null` skips restoration. |

<!-- example:restore-selection -->
```ts
const saved = editor.getSelection();
function onConfirm(replacement: string) {
  if (editor.restoreSelection(saved)) {
    editor.replaceSelection(replacement);
  }
}
```

## getSelectedText() {#get-selected-text}

`editor.getSelectedText(): string`

Reads the selected text with newlines between paragraphs. Returns an empty string when no text is selected.

<!-- example:get-selected-text -->
```ts
const text = editor.getSelectedText();
```

## getSelectionRect() {#get-selection-rect}

`editor.getSelectionRect(): DOMRect | null`

Returns viewport bounds, or `null` without a range. A caret may have an empty rectangle.

<!-- example:get-selection-rect -->
```ts
const rect = editor.getSelectionRect();
if (rect) console.log(rect.left, rect.bottom);
```

## focus() {#focus}

`editor.focus(): void`

Moves keyboard focus to the mounted editor.

<!-- example:focus -->
```ts
editor.focus();
```

[replaceSelection](/yurich/api/content/#replace-selection)
