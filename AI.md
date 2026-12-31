# Integrate Yurich into a React app

Yurich is a headless React 18+ rich text editor built on native `contentEditable`. Use it to build a custom toolbar and edit, save, and reopen HTML documents with extension-defined formatting.

## Start with the installed version

Run `npm install yurich` in a React app. In an existing project, check the lockfile and `node_modules/yurich/package.json` for the installed version, then confirm public imports and signatures in `node_modules/yurich/dist/index.d.ts`. Use `yurich` for core imports. Check the matching declarations in `dist/image.d.ts`, `dist/markdown.d.ts`, `dist/suggestion.d.ts`, `dist/task-list.d.ts`, `dist/table.d.ts`, `dist/code-highlight.d.ts`, and `dist/toolbar.d.ts` for optional entry points. In Next.js App Router, put the component that calls `useEditor` in a client module with `'use client'`.

## Set up the editor

- Call `useEditor({ extensions, initialValue })`, pass the returned instance to `<EditorProvider editor={editor}>`, and render `<EditorContent ariaLabel="Article body" />` inside it. Provide the editable field and toolbar styles in the app.
- Register each extension before calling its commands or loading content that needs its markup. For example, use `[Bold, Link]` with `editor.execute('toggleBold')` and `editor.execute('setLink', { href })`. Unknown command names throw at runtime. Only registered formatting is preserved by the document schema.
- Typing shortcuts work automatically with `Heading`, `OrderedList`, `UnorderedList`, `TaskList`, `Blockquote`, and `Bold`. Pass `inputRules: false` to `useEditor` to keep literal markers while retaining manual commands. These shortcuts do not require `yurich/markdown`.
- In Yurich 0.7 or later, register `TaskList` from `yurich/task-list` for checkboxes. Use `toggleTaskList` to convert the selection and `toggleTaskChecked` to check the current task. Enter starts a new task and a second Enter leaves the empty item. `TaskList` preserves numbered tasks in HTML and Markdown. Register `OrderedList` for the numbered list typing shortcut.
- Register `Table` from `yurich/table` and bind `useToolbarButton(editor, 'insertTable', { rows: 2, columns: 3 })` for first-click insertion. Direct `editor.execute('insertTable', size)` requires an existing caret or selection in the editor outside a table. With a cell selected, call `addRowBefore`, `addRowAfter`, `addColumnBefore`, `addColumnAfter`, `deleteRow`, `deleteColumn` or `deleteTable`. Bind toolbar buttons with `useToolbarButton(editor, 'mergeCells')` and `useToolbarButton(editor, 'splitCell')`. The hook checks the selection automatically. `editor.execute('mergeCells')` merges a rectangular selection of two or more cells. Pass a `TableSize` only for an explicit area starting at the current cell. Each populated cell starts on its own line in row order. `splitCell` keeps content at the top left. A table caption is a `tableCaption` child of the `table` node in JSON and a paragraph above the table in Markdown.
- Deleting a selection that spans part of a table and text in a paragraph outside it removes only the selected text and preserves the cells. This rule excludes selections containing the entire table.
- Register `CodeHighlight` from `yurich/code-highlight` to use `toggleCodeBlock` and `editor.execute('setCodeLanguage', 'ts')`. Language changes apply to all selected blocks. The optional module colors code with CSS Custom Highlight where available. HTML and JSON keep the language, with no token spans.
- Register `Link` for automatic URLs on Space, Enter and paste. Use `autoLink: false` to keep manual links only. The built-in `editor.execute('clearFormatting')` clears inline formatting on a selection unless the app overrides that command.
- Import `Mention`, `SlashCommands`, `Suggestion`, `SuggestionList` and `useSuggestion` from `yurich/suggestion` in Yurich 0.6 or later. Register `Mention.configure({ items: [{ id: '42', label: 'June' }] })` for @ search. Render one `<SuggestionList editor={editor} ariaLabel="Suggestions" />` beside `EditorContent`, or use `useSuggestion(editor)` for custom rendering. Spread `listProps` and `getItemProps(index)` on the list and options.
- Search for `John Smith` with `@John`. The first whitespace ends a query. Inline `items(query, signal)` functions work across React renders. Forward `signal` to `fetch` to cancel when the query changes or the menu closes. A replacement function applies to the next query. To discard an active search, keep `useEditor` in the parent and change only the menu component's React `key`.
- For slash commands register the command owner, e.g. `Heading`, and `SlashCommands({ items: [{ label: 'Heading', command: 'setHeading', value: 2 }] })`. Use `Suggestion({ trigger, items, onSelect })` for custom triggers. The editor removes the query before invoking `onSelect(editor, item)`.
- For direct insertion register `Mention` and run `editor.execute('insertMention', { id: '42', label: 'June' })`. Valid mentions take precedence over custom `span` marks in either registration order. A mention is indivisible. Count the visible name including @. HTML and the JSON text mark's `attrs['data-mention-id']` preserve the ID. Validate IDs and permissions server-side before sending notifications.
- To stop suggestions while preserving IDs, switch from `Mention.configure({ items })` to `Mention`. Removing the extension makes existing names editable and drops their IDs without adding an undo step.
- Import `Image` from `yurich/image` and register it for inline images. Call `editor.execute('insertImage', { src, alt, width })` with an absolute HTTP(S) URL. `useToolbarButton(editor, 'updateImage', { width: 48, height: null })` and `useToolbarButton(editor, 'removeImage')` enable their buttons only when an image is selected.
- Dragging a selected image's corner with a mouse or touch preserves its aspect ratio and commits the width in one undo step. Use `Image.configure({ resize: false })` to disable handles while keeping `updateImage`. For a keyboard-accessible size control, pass `{ width: 48, height: null }` to `updateImage`. Import the `ImageUpdate` type from `yurich/image`. Omitted fields stay unchanged.
- Register `Image` alone for local previews from file selection, paste and drop. Bind `useToolbarButton(editor, 'pickImage')` to choose one or more photos at the original selection. For an existing `File`, `File[]` or `FileList`, call `editor.execute('uploadImage', files)`. Only configure an upload handler when the app needs to send files.
- Use `Image.configure({ upload })` to upload once per selection, paste, drop or `uploadImage` call. Set `autoUpload: false` to wait until the app calls `Image.uploadPending(editor)`, for example on save or submit. In both modes, send the `File[]` from `upload(files, signal)` in one request and return an array of URLs or `ImageAttributes` in file order, even for one file. Pass the signal to fetch. Validate files on the server.
- Await `Image.uploadPending(editor)` before saving. Keep the form open if it rejects. Local previews are omitted from HTML, JSON and Markdown. Existing remote images and deleted files are skipped. Removing a remote image does not delete the file from storage.
- In Yurich 0.7+, import `useToolbarButton` from `yurich/toolbar`. Call `const bold = useToolbarButton(editor, 'toggleBold')` and render `<button {...bold}>Bold</button>`. Pass built-in command names directly, including one-time actions such as `useToolbarButton(editor, 'clearFormatting')`. The hook handles the button type, selection, focus and execution. It sets `disabled` for read-only or unmounted editors and checks selection requirements for commands such as `removeLink`. Only toggles, including those created by `mark()` and `block()`, receive `aria-pressed`.
- For custom behavior use `useToolbarButton(editor, action, state?)`. Both callbacks receive the same editor. Read the restored selection in the action. The optional `state` selector can return `{ disabled?: boolean, pressed?: boolean }` and can be inline. For a [citation button](https://leeyujoo.com/yurich/extensions/extension-object.md), use `e => { const pressed = e.isActive('citation'); return { pressed, disabled: !pressed && !e.getSelectedText() }; }`. Spread the returned props directly. Use `useIsActive` to read formatting state independently of a button.
- For custom focus behavior or earlier versions, use your own `type="button"`, `onMouseDown={event => event.preventDefault()}` and `onClick`. Focus the editor when needed before `editor.execute()`. Inline format toggles apply to the next input at a caret.

## Save and load content

- For a dialog, keep the original object from `editor.getSelection()`. Only apply the edit if `editor.restoreSelection(saved)` returns true. Edits and document replacements invalidate saved selections. Use `insertText` or `insertHTML` at a caret or over selected text. Use `replaceSelection` to require a nonempty range.
- Use `editor.getText()` to read plain text and `editor.isEmpty()` to check whether the document is free of text, images, tasks and tables. Images and alt text add no characters. Count text on either side of an image separately. `editor.clearContent()` is undoable.
- Use `useEditorState(editor, e => e.getCharacterCount())` for the displayed count. `maxLength` uses the same grapheme boundaries and truncates pasted content to fit. Use `getWordCount()` for words. These features require `Intl.Segmenter` for full Unicode support.
- Use `readOnly` in `useEditor` for React state or call `editor.setEditable(false)` to block edits while allowing document loading. A direct mode change persists across renders until the `readOnly` value changes.
- `<EditorContent placeholder="Write here" />` exposes `aria-placeholder` and `data-empty`. Provide CSS for the hint and a separate accessible name.

- `initialValue` is read when the editor is created. On form submission, call `editor.getHTML()`. To restore a saved draft or switch documents, call `editor.setHTML(html, { history: false })` to start a fresh undo history.
- Use `onChange(html)` for a preview or deferred persistence outside the editor. Keep that state outside `EditorContent` and avoid calling `setHTML` in the change callback. Replacing the document on each input can interrupt typing and IME composition.
- For Markdown, import `Markdown` from `yurich/markdown` and pass `markdown: Markdown` to `useEditor`. Call `editor.setMarkdown(source)` and `editor.getMarkdown()`. Register the matching extensions to read and write task markers, pipe tables and code languages. Save HTML to retain merged cells, mention IDs, image dimensions and custom marks.
- Use `getJSON()` for structured consumers such as rendering and indexing.

## Verify the flow

Select a word and click the formatting button. Submit and check the exact HTML, then change the content and restore the draft to confirm the editor returns to the saved HTML. If the app previews content as the user types, compose and commit a word with the target IME and verify that the preview and editor retain the committed text. For a custom extension, also check paste, load, and export with that extension enabled.

- [Runnable article form](https://github.com/YUJOO-LEE/yurich/tree/master/examples/article-form)
- [React setup and HTML persistence](https://leeyujoo.com/yurich/quick-start.md)
- [Formatting commands](https://leeyujoo.com/yurich/api/commands-and-state.md)
- [React hooks and editor options](https://leeyujoo.com/yurich/api/use-editor.md)
- [Saving and restoring a selection](https://leeyujoo.com/yurich/api/selection.md)
- [Extension factories and commands](https://leeyujoo.com/yurich/api/extensions.md)
- [Image commands and uploads](https://leeyujoo.com/yurich/api/image.md)
- [Autocomplete, mentions and slash commands](https://leeyujoo.com/yurich/api/suggestion.md)
- [Checklist commands](https://leeyujoo.com/yurich/api/task-list.md)
- [Table commands](https://leeyujoo.com/yurich/api/table.md)
- [Syntax highlighting](https://leeyujoo.com/yurich/api/code-highlight.md)
- [Extension field reference](https://leeyujoo.com/yurich/extensions/reference.md)
