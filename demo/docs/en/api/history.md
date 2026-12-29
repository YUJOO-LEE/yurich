# History {#history}

Use `editor.history` (`EditorHistory`) to restore content and selection together. Read-only mode disables undo and redo.

## undo() {#undo}

`editor.history.undo(): void`

Undoes the last edit. Keystrokes less than 300 ms apart form a single step.

<!-- example:undo -->
```ts
editor.history.undo();
```

## redo() {#redo}

`editor.history.redo(): void`

Reapplies the last undone edit. A new edit clears the redo stack.

<!-- example:redo -->
```ts
editor.history.redo();
```

## canUndo() {#can-undo}

`editor.history.canUndo(): boolean`

Returns `true` if undo is available. Subscribe with `useCanUndo` in React.

<!-- example:can-undo -->
```ts
const disabled = !editor.history.canUndo();
```

## canRedo() {#can-redo}

`editor.history.canRedo(): boolean`

Returns `true` if redo is available. Subscribe with `useCanRedo` in React.

<!-- example:can-redo -->
```ts
const disabled = !editor.history.canRedo();
```

[Editing rules and history](/yurich/features/history/)
