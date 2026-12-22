# Bold {#bold}

Import `Bold` from `yurich` and add it to the editor’s `extensions` array. The toolbar calls `toggleBold` and reads the active state through `useIsActive`.

Select “Yurich” in the example and click **{{copy:bold}}**. `getHTML()` returns `{{copy:boldResult}}`. Click again with the same selection to remove bold. Type `**Yurich**` to make just `Yurich` bold. Undo once to restore the asterisks.

At a caret, press `Mod+B` and type to add bold text. Press it again to continue typing without bold. When only part of the selection is bold, toggling applies bold to the entire selection.

# Italic {#italic}

Enable `Italic` to add emphasis to selected text. Connect your button to `toggleItalic` and keep the selection when the pointer presses the button.

Select “Yurich” and click **{{copy:italic}}**. The selected word is stored as `<em>Yurich</em>`. Click the button again to remove the emphasis.

At a caret, press `Mod+I` and type to add italic text. Press it again to continue typing without italics. Loaded HTML may use `<i>`, which is normalized to `<em>` in output. Other marks on the same text can remain in place.

# Underline {#underline}

Enable `Underline` for underlined text. The command is `toggleUnderline`, and `useIsActive` can drive the button’s pressed state.

Select “Yurich” and click **{{copy:underline}}**. The output contains `<u>Yurich</u>`. Toggle the same selection again to remove the underline.

Turn the format on at a caret to apply it to the text you type next. Use `Mod+U` to run the command by keyboard. Choose the `Link` extension and `setLink` when the text needs to navigate to a URL.

# Strikethrough {#strikethrough}

Enable `Strikethrough` when a user needs to mark selected text as crossed out. Use `toggleStrikethrough` for the button.

Select “Yurich” and click **{{copy:strike}}**. The crossed-out word appears as `<s>Yurich</s>` in HTML. The text stays in the document.

Turn the format on at a caret to apply it to the text you type next. The shortcut is `Mod+Shift+S`. HTML loaded with `<del>` is normalized to `<s>`.

# Inline code {#code}

Enable `Code` for short code fragments inside a paragraph. Connect the control to `toggleCode`.

Select “fetch()” and click **{{copy:inlineCode}}**. The document contains `{{copy:inlineCodeResult}}`.

Turn the format on at a caret to apply it to the text you type next. For a standalone snippet that preserves newlines, use the [code block guide](/yurich/features/code-block/).

# Link {#link}

Enable `Link` and call `editor.execute('setLink', { href })`. This example opens a prompt while preserving the selection and adds a separate remove button.

Select “{{copy:demoLink}}”, click **{{copy:addLink}}**, and use `https://example.com`. The output includes `{{copy:linkResult}}`. Click inside the link or select its text, then click **{{copy:removeLink}}**.

The supported URL prefixes are `http://`, `https://`, and `mailto:`. At a caret, adding a link inserts its URL as the visible text. `removeLink` can remove a whole link at the caret. With `Link`, press Space or Enter after a URL, or paste it, to create a link. Paste a URL over a selection to link the selected text.

# Heading {#heading}

Enable `Heading` and pass a number from 1 to 6 as the second argument of `setHeading`. The button calls `useIsActive(editor, 'setHeading', 2)` to check for the particular level.

Put the caret in “{{copy:headingSample}}” and click **{{copy:headingTwo}}**. The first block becomes `{{copy:headingResult}}`. Click **{{copy:paragraph}}** to restore a paragraph. Start a paragraph with `#` or `##` and press Space for a level 1 or 2 heading.

A selection covering multiple blocks applies the heading to each of those blocks. `removeHeading` converts the selected blocks to paragraphs. A heading applied to a list item takes it out of the list.

# Numbered list {#ordered-list}

Enable `OrderedList` and connect a button to `toggleOrderedList`. Choose this for steps where order carries meaning.

Select both paragraphs and click **{{copy:ordered}}**. The result is an `<ol>` with two `<li>` items. Select the list and toggle it again to turn its items into paragraphs. Type `1.` at the start of a paragraph and press Space to start a numbered list.

With the caret in one item, the command operates on that item. Removing or changing a middle item can split the surrounding list.

# Bulleted list {#unordered-list}

Enable `UnorderedList` and connect a button to `toggleUnorderedList`. The command converts paragraphs or selected list items to a bulleted list.

Select “{{copy:unorderedFirst}}” and “{{copy:unorderedSecond}}” across both paragraphs. Click **{{copy:unordered}}** and check for a `<ul>` with two `<li>` elements. Type `-` at the start of a paragraph and press Space to start a bulleted list.

You can register `OrderedList` alongside it and convert a selection between the two types. Only the selected items change when converting part of a list.

# Blockquote {#blockquote}

Enable `Blockquote` and call `toggleBlockquote` to style one or more blocks as a quotation.

Place the caret in the sample paragraph and click **{{copy:quote}}**. The output changes to `{{copy:quoteResult}}`. Toggle again to return to a paragraph. Type `>` at the start of a paragraph and press Space to create a blockquote.

Yurich is headless, so add your own quote styling to the editable area and rendered content. Applying a quote to a list item removes that item from the list.

# Code block {#code-block}

Enable `CodeBlock` and use `toggleCodeBlock` for standalone, preformatted code. The command creates a `<pre>` block.

Put the caret in the sample paragraph and click **{{copy:codeBlock}}**. The result is `{{copy:codeBlockResult}}`. A plain-text paste inside this block keeps its line breaks.

Add any code theme or syntax highlighting in the application. For short expressions that belong within a sentence, use [inline code](/yurich/features/code/).

# Text alignment {#text-align}

Enable `TextAlign` to change alignment on selected blocks. This example wires up left, center, right, and justified alignment with command-specific pressed states.

Put the caret in “{{copy:alignmentSample}}” and click **{{copy:center}}**. The paragraph has `style="text-align: center"` in HTML and `attrs.textAlign` is `"center"` in JSON.

If the command covers several blocks, each selected block is aligned. Enable `TextAlign` in every editor that will load or preserve the saved alignment.

# Undo and redo {#history}

History is available on the editor instance. Use `useCanUndo` and `useCanRedo` to make your buttons update after edits.

Type in the editor and click **{{copy:undo}}**, then **{{copy:redo}}**. Undo also restores the saved selection. Use `Mod+Z` to undo, and `Mod+Shift+Z` or `Mod+Y` to redo.

`historyLimit` controls the undo depth and defaults to 100. Load an unrelated document with `setHTML(html, { history: false })` when the previous document must not be restored through Undo.

# Paste and schema {#clipboard}

Pick the formats your editor should keep by registering the corresponding extensions. The built-in paste handler reads the clipboard and applies the active schema.

Copy the sample below and paste it into the editor. Bold and the link keep their formatting. Italics become plain text.
<div class="clipboard-sample"><p data-clipboard-sample><strong>Bold text</strong> · <em>Italic text</em> · <a href="https://example.com/">Link</a></p></div>

With `Heading`, `Code`, and `Link` enabled, you can copy this section from its heading through the Features link below and paste it with its formatting intact. Plain-text paste inserts text without parsing it as HTML. Dropping content into the editor is disabled. Register `Italic` if italic needs to survive paste and export.

# IME composition {#ime}

Use `onChange` to update a separate HTML preview when typing Korean, Japanese, or Chinese text. If characters split apart mid-composition, check whether app code replaces the editable document during input. `setHTML()` replaces the document, so calling it after every change can also move the caret.

Switch to a Korean IME, type “한글” in the editor, and commit the composition. Check that the editor and HTML output both show “한글”. Yurich defers normalization during composition and reports the committed content to the preview.

Keep `initialValue` for the first load. Pass `onChange` the state setter for the separate preview and reserve `setHTML()` for explicit actions like [restoring a saved draft](/yurich/#restore-a-draft).

# HTML and JSON export {#html-and-json}

Use `getHTML()` when your app needs to save and reopen a document. Use `getJSON()` for a structured representation such as a content preview or indexing.

Click **{{copy:export}}**. The callback receives `html` containing `{{copy:exportResult}}` and a JSON document whose text node carries a `bold` mark. Use `onChange` and `onChangeJSON` to observe updates between saves.

Treat JSON results as immutable. The public editor loads HTML, so save the HTML if the document will reopen. See [Save and restore HTML](/yurich/#save-and-restore-html) for loading a saved draft.

# Reactive React state {#react-state}

Use `useEditorState` when your UI depends on a derived value from the editor. Keep reading editor values inside the selector so the component is subscribed to updates.

The initial length of “{{copy:stateSample}}” is {{copy:stateLength}}. Press Enter at the end to increase the length by one. `getCharacterCount()` and `maxLength` count the same graphemes. `👍🏽`, `👨‍👩‍👧‍👦` and a line break each count as one.

Return a primitive for a small status value. For formatting buttons and history controls, prefer `useIsActive`, `useCanUndo`, and `useCanRedo`. Use `useEditorContext` when a control receives the editor through `EditorProvider`.
