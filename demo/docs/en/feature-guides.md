# Bold {#bold}

Add `Bold` to `extensions` and bind the button with `useToolbarButton(editor, 'toggleBold')`. The hook keeps the selection and updates the pressed state.

1. Select “Yurich” in the example and click **{{copy:bold}}**. `getHTML()` returns `{{copy:boldResult}}`.
2. Click again with the same selection to remove bold.

| Situation | What happens |
| --- | --- |
| Shortcut | At a caret, press `Mod+B` and type to add bold text. Press it again to continue typing without bold. |
| Mixed formatting | When only part of the selection is bold, toggling applies bold to the entire selection. |
| Typing shortcut | Type `**Yurich**` to make just `Yurich` bold. Undo once to restore the asterisks. |

# Italic {#italic}

Enable `Italic` and bind the button with `useToolbarButton(editor, 'toggleItalic')`.

1. Select “Yurich” and click **{{copy:italic}}**. The selected word is stored as `<em>Yurich</em>`.
2. Click the same button again to remove the formatting.

| Situation | What happens |
| --- | --- |
| Shortcut | At a caret, press `Mod+I` and type to add italic text. Press it again to continue typing without italics. |
| HTML | Loaded HTML may use `<i>`, which is normalized to `<em>` in output. Other marks on the same text can remain in place. |

# Underline {#underline}

Enable `Underline` and bind the button with `useToolbarButton(editor, 'toggleUnderline')`.

1. Select “Yurich” and click **{{copy:underline}}**. The output contains `<u>Yurich</u>`.
2. Toggle the same selection again to remove the underline.

| Situation | What happens |
| --- | --- |
| Typing at the caret | Turn the format on at a caret to apply it to the text you type next. |
| Shortcut | Use `Mod+U` to run the command by keyboard. |
| `Link` | Choose the `Link` extension and `setLink` when the text needs to navigate to a URL. |

# Strikethrough {#strikethrough}

Enable `Strikethrough` when a user needs to mark selected text as crossed out. Use `toggleStrikethrough` for the button.

1. Select “Yurich” and click **{{copy:strike}}**. The crossed-out word appears as `<s>Yurich</s>` in HTML. The text stays in the document.
2. Click the same button again to remove the formatting.

| Situation | What happens |
| --- | --- |
| Typing at the caret | Turn the format on at a caret to apply it to the text you type next. |
| Shortcut | The shortcut is `Mod+Shift+S`. |
| HTML | HTML loaded with `<del>` is normalized to `<s>`. |

# Inline code {#code}

Enable `Code` for short code fragments inside a paragraph. Connect the control to `toggleCode`.

1. Select “fetch()” and click **{{copy:inlineCode}}**. The document contains `{{copy:inlineCodeResult}}`.
2. Click the same button again to remove the formatting.

| Situation | What happens |
| --- | --- |
| Typing at the caret | Turn the format on at a caret to apply it to the text you type next. |
| Multiple lines | For a standalone snippet that preserves newlines, use the [code block guide](/yurich/features/code-block/). |

# Link {#link}

Enable `Link` and call `editor.execute('setLink', { href })`. This example opens a prompt while preserving the selection and adds a separate remove button.

1. Select “{{copy:demoLink}}”, click **{{copy:addLink}}**, and use `https://example.com`. The output includes `{{copy:linkResult}}`.
2. Click inside the link or select its text, then click **{{copy:removeLink}}**.

| Situation | What happens |
| --- | --- |
| URL | The supported URL prefixes are `http://`, `https://`, and `mailto:`. |
| No selection | At a caret, adding a link inserts its URL as the visible text. |
| Remove a link | With the caret in the link, `removeLink` removes the entire link and keeps the text. |
| Automatic links | With `Link`, press Space or Enter after a URL, or paste it, to create a link. |
| Paste over text | Paste a URL over a selection to link the selected text. |

# Image {#image}

Register `Image` from `yurich/image`. Bind the file picker with `useToolbarButton(editor, 'pickImage')`. Photos appear at the original caret position. To insert an image by URL, pass its address and alt text to `insertImage`.

1. Place the caret before “Yurich” and click **{{copy:insertImage}}**.
2. Select the logo and drag a corner with the mouse or a finger to resize it proportionally.
3. Click **{{copy:resizeImage}}** to set the width to 48 pixels. Click **{{copy:removeImage}}** to remove the logo.
4. Use **{{copy:chooseImages}}**, paste a screenshot or drop a photo. The preview appears only in the editor.

| Situation | What happens |
| --- | --- |
| Local preview | With `Image` alone, picked, pasted and dropped files stay on the device. Local previews are omitted from HTML and JSON. |
| Custom picker | Pass the `FileList` directly to `editor.execute('uploadImage', input.files)`. You can also pass a `File` or `File[]`. |
| Upload on insert | With `Image.configure({ upload })`, each selection, paste or drop calls `upload(files, signal)` once with all the files. Return an array of URLs in file order, even for one image. |
| Manual upload | With `autoUpload: false`, call `Image.uploadPending(editor)` when saving. Yurich passes the remaining files to `upload(files, signal)` in one call, skipping deleted photos and existing URLs. |
| Save the document | After `await Image.uploadPending(editor)` succeeds, save `editor.getHTML()` to keep the dimensions. |
| Cancel a request | Pass `signal` to `fetch`. Removing the last copy of any photo cancels its entire request. You can retry the other photos in that request. |
| Allowed sources | Restrict hosts with `allowSource`. |
| Resizing | Use `Image.configure({ resize: false })` to hide the handles. You can still resize with `updateImage`. |
| Character count | Images and alt text do not count toward `maxLength`. Yurich counts characters and words on either side of an image separately. |

# Heading {#heading}

Enable `Heading` and pass a level from 1 to 6. Use `useToolbarButton(editor, 'setHeading', 2)` for a level 2 heading.

1. Put the caret in “{{copy:headingSample}}” and click **{{copy:headingTwo}}**. The first block becomes `{{copy:headingResult}}`.
2. Click **{{copy:paragraph}}** to restore a paragraph.

| Situation | What happens |
| --- | --- |
| Typing shortcut | Start a paragraph with `#` or `##` and press Space for a level 1 or 2 heading. |
| Multiple blocks | A selection covering multiple blocks applies the heading to each of those blocks. `removeHeading` converts the selected blocks to paragraphs. |
| List item | A heading moves a text-only item out of the list. If the item contains a paragraph, nested list, or table, the item stays in the list and only the selected text blocks change. |

# Numbered list {#ordered-list}

Enable `OrderedList` and connect a button to `toggleOrderedList`. Choose this for steps where order carries meaning.

1. Select both paragraphs and click **{{copy:ordered}}**. The result is an `<ol>` with two `<li>` items.
2. Select both items and click the same button again to restore the two paragraphs.

| Situation | What happens |
| --- | --- |
| Typing shortcut | Type `1.` at the start of a paragraph and press Space to start a numbered list. |
| List item | With the caret in one item, the command operates on that item. |
| Middle item | Removing or changing a middle item can split the surrounding list. |
| Nested lists | When you select a parent item and its children together, switching the list type changes only the parent. The nested list keeps its type and indentation. |

# Bulleted list {#unordered-list}

Enable `UnorderedList` and connect a button to `toggleUnorderedList`. The command converts paragraphs or selected list items to a bulleted list.

1. Select “{{copy:unorderedFirst}}” and “{{copy:unorderedSecond}}” across both paragraphs. Click **{{copy:unordered}}** and check for a `<ul>` with two `<li>` elements.
2. Select both items and click the same button again to restore the two paragraphs.

| Situation | What happens |
| --- | --- |
| Typing shortcut | Type `-` at the start of a paragraph and press Space to start a bulleted list. |
| Switch list type | You can register `OrderedList` alongside it and convert a selection between the two types. Only the selected items change when converting part of a list. |
| Nested lists | When you select a parent item and its children together, switching the list type changes only the parent. The nested list keeps its type and indentation. |

# Checklist {#task-list}

`useEditor({ extensions: [TaskList] })`

1. Check **{{copy:buy}}**. Only the first item is marked complete.
2. Put the caret after **{{copy:wash}}** and press Enter. A new unchecked item appears.
3. Press Enter again on the empty item to return to a paragraph.

| Action | Result |
| --- | --- |
| Keyboard | `Mod+Enter` Toggle completion on the current item. This works with the keyboard or a checkbox. |
| `[ ]` / `[x]` | Enter `[ ]` or `[x]` followed by a space to start an unfinished or completed task. |
| Markdown | `- [ ] {{copy:buy}}` → `- [x] {{copy:buy}}` |
| Numbered tasks | `TaskList` alone preserves the number and checked state in `1. [x] {{copy:buy}}`. |

# Table {#table}

Register `Table` and bind `useToolbarButton(editor, 'mergeCells')`. The button is enabled only for a rectangular selection of two or more cells.

1. Drag from **{{copy:apple}}** to **{{copy:grapes}}** to select both cells. Click **{{copy:mergeCells}}**. Both names now appear on separate lines in one cell.
2. Click **{{copy:splitCell}}**. The row has two cells again.
3. Click **{{copy:addRow}}**, then **{{copy:addColumn}}**. The table now has three rows and three columns.

| Action | Result |
| --- | --- |
| Keyboard | Tab moves to the next cell. Shift+Tab goes back. Tab in the last cell adds a row. |
| Partial deletion | If you drag to select part of a table and text in a paragraph outside it, deleting the selection removes the selected text and keeps the cells. This rule excludes selections that contain the entire table. |
| Save | Save HTML to retain merged cells. Markdown treats the first row as the header and cannot store spans. |
| HTML | `rowspan` / `colspan` |

# Syntax highlighting {#code-highlight}

Register `CodeHighlight` on its own. It includes [code blocks](/yurich/features/code-block/) and adds syntax colors.

1. Press **TypeScript**. The paragraph becomes a TypeScript code block.
2. In the editor, `const`, `string` and `"{{copy:apple}}"` appear in different colors.
3. Press **{{copy:codeBlock}}**. The same text returns to a regular paragraph.

| Action | Result |
| --- | --- |
| Setting a language | `setCodeLanguage` turns selected paragraphs into code blocks and sets their language. The text stays unchanged. |
| Language | With no language set, colors follow JavaScript. Unknown languages stay plain. |
| HTML | Syntax colors are editor decorations. The saved HTML keeps the language without color spans. |
| CSS | Only browsers supporting CSS Custom Highlight display the colors. Other browsers keep editable code. |

# Blockquote {#blockquote}

Enable `Blockquote` and call `toggleBlockquote` to style one or more blocks as a quotation.

1. Place the caret in the sample paragraph and click **{{copy:quote}}**. The output changes to `{{copy:quoteResult}}`.
2. Click the same button again to remove the formatting.

| Situation | What happens |
| --- | --- |
| Typing shortcut | Type `>` at the start of a paragraph and press Space to create a blockquote. |
| Appearance | Yurich is headless, so add your own quote styling to the editable area and rendered content. |
| List item | A quote moves a text-only item out of the list. If the item contains a paragraph, nested list, or table, the item stays in the list and only the selected text blocks change. |

# Code block {#code-block}

Enable `CodeBlock` and use `toggleCodeBlock` for standalone, preformatted code. The command creates a `<pre>` block.

1. Put the caret in the sample paragraph and click **{{copy:codeBlock}}**. The result is `{{copy:codeBlockResult}}`.
2. Paste two lines of plain text into the block. Both lines stay separate.

| Situation | What happens |
| --- | --- |
| Highlighting | To color code and save its language, register [`CodeHighlight`](/yurich/features/code-highlight/) on its own. |
| Inline code | For short expressions that belong within a sentence, use [inline code](/yurich/features/code/). |

# Text alignment {#text-align}

Enable `TextAlign` to change alignment on selected blocks. This example wires up left, center, right, and justified alignment with command-specific pressed states.

1. Put the caret in “{{copy:alignmentSample}}” and click **{{copy:center}}**.
2. Click **{{copy:left}}** to move the text back to the left.

| Situation | What happens |
| --- | --- |
| Saved alignment | After centering, the paragraph has `style="text-align: center"` in HTML and `attrs.textAlign` is `"center"` in JSON. |
| Multiple blocks | If the command covers several blocks, each selected block is aligned. |
| Reopen a document | Enable `TextAlign` in every editor that will load or preserve the saved alignment. |

# Undo and redo {#history}

History is available on the editor instance. Use `useCanUndo` and `useCanRedo` to make your buttons update after edits.

1. Type `!` at the end of the sentence.
2. Click **{{copy:undo}}**. The `!` disappears.
3. Click **{{copy:redo}}** to bring it back.

| Situation | What happens |
| --- | --- |
| Undo | Use `Mod+Z` to restore the content and selection. |
| Redo | Use `Mod+Shift+Z` or `Mod+Y` to reapply the edit. |
| History limit | `historyLimit` controls the undo depth and defaults to 100. This example keeps 50 steps. |
| Switch documents | Load an unrelated document with `setHTML(html, { history: false })` when the previous document must not be restored through Undo. |

# Paste and schema {#clipboard}

Pick the formats your editor should keep by registering the corresponding extensions. The built-in paste handler reads the clipboard and applies the active schema.

1. Copy the sample below and paste it into the editor.
2. Bold and the link keep their formatting. Italics become plain text.
<div class="clipboard-sample"><p data-clipboard-sample><strong>Bold text</strong> · <em>Italic text</em> · <a href="https://example.com/">Link</a></p></div>

| Situation | What happens |
| --- | --- |
| Formatted text | With `Heading`, `Code`, and `Link` enabled, you can copy this section from its heading through the Features link below and paste it with its formatting intact. |
| Plain text | Plain-text paste inserts text without parsing it as HTML. |
| `Italic` | Register `Italic` if italic needs to survive paste and export. |

# IME composition {#ime}

Use `onChange` to update a separate HTML preview when typing Korean, Japanese, or Chinese text. If characters split apart mid-composition, check whether app code replaces the editable document during input. `setHTML()` replaces the document, so calling it after every change can also move the caret.

1. Switch to a Korean IME, type “{{copy:imeSample}}” in the editor, and commit the composition.
2. Confirm that both the editor and the HTML output show “{{copy:imeSample}}”.

| Situation | What happens |
| --- | --- |
| During composition | Yurich defers normalization during composition and reports the committed content to the preview. |
| `initialValue` | Keep `initialValue` for the first load. |
| Editing | Pass `onChange` the state setter for the separate preview and reserve `setHTML()` for explicit actions like [restoring a saved draft](/yurich/#restore-a-draft). |

# Autocomplete {#suggestion}

Register the triggers you want from `yurich/suggestion` and render one `SuggestionList` next to `EditorContent`.

1. Type `@` and press Enter to insert `@{{copy:person}}`. Backspace removes the whole mention.
2. At the start of the empty line, type `/` and choose **{{copy:headingTwo}}**. Type a title to see the heading.
3. After a space, type `:` and choose 🎉 with ↓ and Enter or by tapping it.

| Situation | Behavior |
| --- | --- |
| ↑ ↓ · Esc · IME | Use ↑ and ↓ to move. Escape closes the list and leaves the query intact. Search waits for IME input to finish. |
| Name search | With an array, type `@John` to find and select `John Smith`. The first space ends the search. |
| Remote search | Pass the `signal` from `items(query, signal)` to `fetch`. Re-rendering keeps the search active. Changing the query or closing the menu cancels the request. |
| Custom UI | Use `useSuggestion(editor)` instead of `SuggestionList` for a custom list. Spread `listProps` on the list and `getItemProps(i)` on each option. |
| After choosing a person | The first mention in an empty editor stores its ID in `getJSON().content[0].content[0].marks[0].attrs['data-mention-id']` → `"42"`. Validate pasted IDs and permissions on the server. |

# HTML and JSON export {#html-and-json}

Use `getHTML()` when your app needs to save and reopen a document. Use `getJSON()` for a structured representation such as a content preview or indexing.

1. Click **{{copy:export}}**. Look for `{{copy:exportResult}}` in the `html` field.
2. In `json`, find the text node in the first paragraph. Its `marks` array contains a `bold` mark.

| Situation | What happens |
| --- | --- |
| Editing | Use `onChange` and `onChangeJSON` to observe updates between saves. |
| JSON | Treat JSON results as immutable. |
| Reopen a document | The public editor loads HTML, so save the HTML if the document will reopen. See [Save and restore HTML](/yurich/#save-and-restore-html) for loading a saved draft. |

# Reactive React state {#react-state}

Use `useEditorState` when your UI depends on a derived value from the editor. Keep reading editor values inside the selector so the component is subscribed to updates.

1. The initial length of “{{copy:stateSample}}” is {{copy:stateLength}}.
2. Press Enter at the end to increase the length by one.

| Situation | What happens |
| --- | --- |
| Character count | `getCharacterCount()` and `maxLength` count the same graphemes. `👍🏽`, `👨‍👩‍👧‍👦` and a line break each count as one. |
| Simple values | Return a primitive for a small status value. |
| Toolbar buttons | Use `useToolbarButton` for commands and `useCanUndo` and `useCanRedo` for history. |
| Child components | Use `useEditorContext` when a control receives the editor through `EditorProvider`. |
