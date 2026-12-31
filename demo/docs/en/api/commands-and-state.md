# Formatting {#commands-and-state}

Run commands from registered extensions and inspect the formatting at the selection.

## execute() {#execute}

`editor.execute(command: string, value?: unknown): void`

Runs a named command. Unknown commands throw an error. This example requires `Bold` and `Heading`.

| Parameter | Type | Description |
| --- | --- | --- |
| `command` | `string` | Name of the command to run. |
| `value?` | `unknown` | Value passed to the command. |

<!-- example:execute -->
```ts
editor.execute('toggleBold');
editor.execute('setHeading', 2);
```

[`Mention`](/yurich/api/suggestion/#insert-mention) (`yurich/suggestion` v0.6+) · `editor.execute('insertMention', { id: '42', label: '{{copy:person}}' })` → `@{{copy:person}}`

## clearFormatting {#clear-formatting}

`editor.execute('clearFormatting'): void`

Removes inline formatting, including links, from the selection. Text and block structure stay intact. A registered command with this name takes precedence.

<!-- example:clear-formatting -->
```ts
editor.execute('clearFormatting');
```

## isActive() {#is-active}

`editor.isActive(commandOrName: string, value?: unknown): boolean`

Checks whether a command or extension is active. Use [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) for a React button. To subscribe to the active state separately, use [`useIsActive`](/yurich/api/use-editor/#use-is-active).

<!-- example:is-active -->
```ts
const active = editor.isActive('setHeading', 2);
```

## toggleMark() {#toggle-mark}

`editor.toggleMark(tag: string): void`

Removes the mark if it covers the selection, otherwise applies it. At a caret it toggles the format of the next input.

<!-- example:toggle-mark -->
```ts
editor.toggleMark('strong');
```

## setMark() {#set-mark}

`editor.setMark(tag: string, attrs?: Record<string, string>, text?: string): void`

Validates attributes before applying or updating the mark. At a caret, inserts and marks `text`.

<!-- example:set-mark -->
```ts
editor.setMark('a', { href: 'https://example.com' }, 'Yurich');
```

## removeMark() {#remove-mark}

`editor.removeMark(tag: string): void`

Removes the mark from the selection or the entire mark surrounding a caret.

<!-- example:remove-mark -->
```ts
editor.removeMark('a');
```

## isMarkActive() {#is-mark-active}

`editor.isMarkActive(tag: string): boolean`

Checks the mark across the selection or at the typing position.

<!-- example:is-mark-active -->
```ts
const bold = editor.isMarkActive('strong');
```

## setBlock() {#set-block}

`editor.setBlock(tag: string): void`

Converts selected blocks to the registered tag. Use `p` for a paragraph.

<!-- example:set-block -->
```ts
editor.setBlock('h2');
```

## toggleBlock() {#toggle-block}

`editor.toggleBlock(tag: string): void`

Converts matching blocks back to paragraphs if all match, otherwise applies the tag.

<!-- example:toggle-block -->
```ts
editor.toggleBlock('blockquote');
```

## isBlockActive() {#is-block-active}

`editor.isBlockActive(tag: string): boolean`

Checks whether every selected block matches the tag.

<!-- example:is-block-active -->
```ts
const quoted = editor.isBlockActive('blockquote');
```

## toggleList() {#toggle-list}

`editor.toggleList(tag: 'ol' | 'ul' | 'task'): void`

Toggles an ordered (`ol`) or bulleted (`ul`) list. When you select a parent item and its children together, switching the list type changes only the parent. The nested list keeps its type and indentation.

[`TaskList`](/yurich/api/task-list/) · `editor.toggleList('task')` · `editor.isListActive('task')`

<!-- example:toggle-list -->
```ts
editor.toggleList('ul');
```

## isListActive() {#is-list-active}

`editor.isListActive(tag: 'ol' | 'ul' | 'task'): boolean`

Checks whether all selected blocks are items in the specified list type. When parent and child are selected together, only the parent determines the list type.

<!-- example:is-list-active -->
```ts
const numbered = editor.isListActive('ol');
```

## setBlockStyle() {#set-block-style}

`editor.setBlockStyle(property: string, value: string): void`

Applies a property and value allowed by `blockStyles` to the selected blocks.

<!-- example:set-block-style -->
```ts
editor.setBlockStyle('text-align', 'center');
```

## getBlockStyle() {#get-block-style}

`editor.getBlockStyle(property: string): string | null`

Reads the first selected block’s inline style, or `null` when absent.

<!-- example:get-block-style -->
```ts
const align = editor.getBlockStyle('text-align');
```

[Connect React state](/yurich/features/react-state/)

[useToolbarButton](/yurich/api/use-editor/#use-toolbar-button) · [useEditorState](/yurich/api/use-editor/#use-editor-state) · [useIsActive](/yurich/api/use-editor/#use-is-active)
