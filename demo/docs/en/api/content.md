# Content {#content}

Insert content at the caret or replace a range. Edits are ignored in read-only mode and during composition.

## insertText() {#insert-text}

`editor.insertText(text: string): void`

Inserts plain text or replaces the selection. Preserves line breaks and treats HTML tags as text.

<!-- example:insert-text -->
```ts
editor.insertText({{js:intro}});
```

## insertHTML() {#insert-html}

`editor.insertHTML(html: string): void`

Applies the paste schema before inserting HTML. Enable `Bold` for this example.

<!-- example:insert-html -->
```ts
editor.insertHTML('<strong>Yurich</strong>');
```

## replaceSelection() {#replace-selection}

`editor.replaceSelection(text: string): void`

Replaces an expanded range with plain text. An empty string deletes the selection. A caret alone leaves the document unchanged.

| Parameter | Type | Description |
| --- | --- | --- |
| `text` | `string` | Plain text to replace the selection. |

<!-- example:replace-selection -->
```ts
editor.getText(); // {{js:initialText}}
editor.getSelectedText(); // {{js:selectedText}}
editor.replaceSelection({{js:replacement}});
editor.getText(); // {{js:replacedText}}
```

## getText() {#get-text}

`editor.getText(): string`

Reads plain text with newlines between blocks and at `<br>` elements.

<!-- example:get-text -->
```ts
editor.setHTML('<p>A</p><p>B<br>C</p>');
editor.getText(); // "A\nB\nC"
```

## getCharacterCount() {#get-character-count}

`editor.getCharacterCount(): number`

`getCharacterCount()` and `maxLength` count the same graphemes. `👍🏽`, `👨‍👩‍👧‍👦` and a line break each count as one.

<!-- example:get-character-count -->
```ts
editor.setHTML('<p>👍🏽</p><p>👨‍👩‍👧‍👦</p>');
editor.getCharacterCount(); // 3
```

## getWordCount() {#get-word-count}

`editor.getWordCount(): number`

Counts word segments from `Intl.Segmenter` that contain letters or numbers.

<!-- example:get-word-count -->
```ts
editor.setHTML('<p>Yurich 42!</p>');
editor.getWordCount(); // 2
```

## isEmpty() {#is-empty}

`editor.isEmpty(): boolean`

Returns `true` when the document has no text, images, tables or tasks. Blank lines are empty. Spaces count as text.

<!-- example:is-empty -->
```ts
const canSubmit = !editor.isEmpty();
```

## clearContent() {#clear-content}

`editor.clearContent(): void`

Clears the document. One undo restores the previous content.

<!-- example:clear-content -->
```ts
editor.clearContent();
editor.history.undo();
```

## change() {#change}

`editor.change(edit: () => void): void`

Runs a DOM edit, normalizes the document and records the change in history.

<!-- example:change -->
```ts
editor.change(() => {
  editor.el?.querySelector('p')?.append('!');
});
```

[getHTML](/yurich/api/editor-instance/#get-html) · [setHTML](/yurich/api/editor-instance/#set-html) · [getJSON](/yurich/api/editor-instance/#get-json)
