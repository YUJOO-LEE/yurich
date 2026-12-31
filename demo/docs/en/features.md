# Features

Paragraphs and line breaks work by default. Register extensions for the formats you need, such as bold, lists, and links. The same rules apply when you load, paste, or export content.

## Inline formatting

| Extension | Command | Shortcut |
| --- | --- | --- |
| [`Bold`](/yurich/features/bold/) | `toggleBold` | `Mod+B` |
| [`Italic`](/yurich/features/italic/) | `toggleItalic` | `Mod+I` |
| [`Underline`](/yurich/features/underline/) | `toggleUnderline` | `Mod+U` |
| [`Strikethrough`](/yurich/features/strikethrough/) | `toggleStrikethrough` | `Mod+Shift+S` |
| [`Code`](/yurich/features/code/) | `toggleCode` | |
| [`Link`](/yurich/features/link/) | `setLink`, `removeLink` | |
| [`Image`](/yurich/features/image/) | `pickImage`, `insertImage`, `uploadImage`, `updateImage`, `removeImage` | |

`Mod` is Command on macOS and Control on Windows and Linux. Inline format toggles apply to selected text or, at a caret, to the text you type next. A partially formatted selection becomes fully formatted when toggled.

Pass `{ href: 'https://example.com' }` to `editor.execute('setLink', value)`. With selected text, Yurich links the selection. At a caret, it inserts the URL as linked text. `removeLink` clears link formatting and can remove the whole link at a caret. Supported URL prefixes are `http://`, `https://`, and `mailto:`.

## Blocks and lists

| Extension | Command | Output |
| --- | --- | --- |
| [`Heading`](/yurich/features/heading/) | `setHeading` with a number from 1 to 6, `removeHeading` | Heading or paragraph |
| [`OrderedList`](/yurich/features/ordered-list/) | `toggleOrderedList` | Numbered list |
| [`UnorderedList`](/yurich/features/unordered-list/) | `toggleUnorderedList` | Bulleted list |
| [`Blockquote`](/yurich/features/blockquote/) | `toggleBlockquote` | Quote |
| [`TaskList`](/yurich/features/task-list/) | `toggleTaskList`, `toggleTaskChecked` | Checklist |
| [`Table`](/yurich/features/table/) | `insertTable`, `mergeCells`, `splitCell` | Table |
| [`CodeHighlight`](/yurich/features/code-highlight/) | `toggleCodeBlock`, `setCodeLanguage` | Syntax highlighting |
| [`CodeBlock`](/yurich/features/code-block/) | `toggleCodeBlock` | Preformatted block |

Block commands act on the selected blocks. List commands act on the selected items, splitting the surrounding list when necessary. Applying a heading, quote, or code block to an item with only inline content moves it out of the list. If the item contains a paragraph, nested list, or table, the item stays in the list and only the selected text blocks change.

## Text alignment

Enable [`TextAlign`](/yurich/features/text-align/) and run `alignLeft`, `alignCenter`, `alignRight`, or `alignJustify`. The alignment is saved as `text-align` in HTML and as `attrs.textAlign` in JSON.

## Editing and history

[Undo and redo](/yurich/features/history/), [Paste and schema](/yurich/features/clipboard/), [IME composition](/yurich/features/ime/), [Autocomplete](/yurich/features/suggestion/)

- The editor supports browser text input and pauses document normalization during IME composition.
- Pasted HTML is filtered by the enabled schema. Plain-text paste stays text. Register `Image` to paste or drop image files.
- Use `editor.history.undo()` and `editor.history.redo()`, or `Mod+Z`, `Mod+Shift+Z`, and `Mod+Y`. Undo and redo restore the selection with the content.
- Use `useCanUndo(editor)` and `useCanRedo(editor)` to keep history buttons in sync.

## HTML and JSON

[HTML and JSON export](/yurich/features/html-and-json/)

- Read HTML with `editor.getHTML()` or observe it through `onChange`. Load HTML through `initialValue` or `editor.setHTML(html)`.
- Read structured output with `editor.getJSON()` or `onChangeJSON`. Treat the returned JSON as immutable. The public API loads HTML, and exports JSON for consumers that need structured output.
- Use `toHTML(element, extensions)` and `toJSON(element, extensions)` to serialize a DOM element with a specific set of extensions.

See [Save and restore HTML](/yurich/#save-and-restore-html) for a full example.

## React integration

[Reactive React state](/yurich/features/react-state/) · [useToolbarButton](/yurich/api/use-editor/#use-toolbar-button)

- Create the editor with `useEditor`, pass it to `EditorProvider`, and mount the editable area with `EditorContent`.
- Inside a provider, get the editor with `useEditorContext`. Bind buttons with `useToolbarButton`. Read a format with `useIsActive` or a derived value with `useEditorState`.
- Style the editable element via `className` and label it with `ariaLabel` or `ariaDescribedBy`.

Use [Custom extensions](/yurich/extensions/) to add formats, blocks, or commands to the schema. The [API reference](/yurich/api/) lists the full public signatures.
