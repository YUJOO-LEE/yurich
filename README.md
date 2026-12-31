# yurich

[![GitHub](https://img.shields.io/github/stars/YUJOO-LEE/yurich?style=flat)](https://github.com/YUJOO-LEE/yurich)
[![npm](https://img.shields.io/npm/v/yurich)](https://www.npmjs.com/package/yurich)

A headless React rich text editor built on native `contentEditable` and the Selection API. Build a toolbar with your own components, save and reopen documents as HTML, and support IME input for Korean, Japanese, and Chinese. Yurich has zero runtime dependencies. React and React DOM 18+ are peer dependencies.

```sh
npm install yurich
```

[Quick start](https://leeyujoo.com/yurich/#quick-start) | [Live demo](https://leeyujoo.com/yurich/#live-demo) | [API reference](https://leeyujoo.com/yurich/api/)

- [Try the article form](https://github.com/YUJOO-LEE/yurich/tree/master/examples/article-form) to apply formatting, submit HTML, and restore a draft.
- [Keep IME input intact](https://leeyujoo.com/yurich/features/ime/) while showing a live preview in React.
- [AI integration guide](https://leeyujoo.com/yurich/ai.md) covers the editor APIs, common integration mistakes, and checks to run. The same guide ships as `node_modules/yurich/AI.md`.

## Why yurich?

- **Zero runtime dependencies** — React and React DOM are peer dependencies.
- **Native contentEditable** — Uses the browser's built-in editing with the Selection API directly. Does **not** use `document.execCommand`.
- **HTML-native model** — The DOM *is* the document. No separate document model to sync.
- **Schema from extensions** — The extensions you enable define which tags exist. Everything else is removed on paste, on load, and in the output.
- **Headless** — You supply the toolbar and layout. The optional `Image` extension provides resize handles that you can turn off.
- **Accessible** — ARIA roles and keyboard shortcuts built in.
- **IME/Composition support** — The document is left alone while a CJK or other IME composition is in progress.

## Quick Start

With Yurich 0.7+, use the optional `yurich/toolbar` hook to wire up your own buttons.

```tsx
import { Bold, EditorContent, EditorProvider, Italic, Underline, useEditor } from 'yurich';
import { useToolbarButton } from 'yurich/toolbar';

function MyEditor() {
  const editor = useEditor({
    extensions: [Bold, Italic, Underline],
    initialValue: '<p>Hello World!</p>',
    onChange: html => console.log(html),
  });
  const bold = useToolbarButton(editor, 'toggleBold');
  const italic = useToolbarButton(editor, 'toggleItalic');
  const underline = useToolbarButton(editor, 'toggleUnderline');

  return (
    <EditorProvider editor={editor}>
      <div role="group" aria-label="Formatting">
        <button {...bold}>Bold</button>
        <button {...italic}>Italic</button>
        <button {...underline}>Underline</button>
      </div>
      <EditorContent className="my-editor" ariaLabel="Rich text editor" />
    </EditorProvider>
  );
}
```

Click **Bold** first and type, or select text before clicking to format just the selection. [Customize toolbar behavior](#toolbar-buttons).

## Extensions

| Extension | Commands | Keyboard Shortcut |
|---|---|---|
| `Bold` | `toggleBold` | `Mod+B` |
| `Italic` | `toggleItalic` | `Mod+I` |
| `Underline` | `toggleUnderline` | `Mod+U` |
| `Strikethrough` | `toggleStrikethrough` | `Mod+Shift+S` |
| `Code` | `toggleCode` | — |
| `Link` | `setLink`, `removeLink` | — |
| [`Image`](#inline-images) from `yurich/image` | `pickImage`, `insertImage`, `uploadImage`, `updateImage`, `removeImage` | — |
| [`Mention`](#autocomplete-and-mentions) from `yurich/suggestion` | `insertMention` | `@` with a list |
| [`SlashCommands`, `Suggestion`](#autocomplete-and-mentions) from `yurich/suggestion` | Run registered commands or an app callback | `/` or a custom trigger |
| [`TaskList`](#checklists) from `yurich/task-list` | `toggleTaskList`, `toggleTaskChecked` | `Mod+Enter` |
| [`Table`](#tables) from `yurich/table` | `insertTable`, row and column commands, `mergeCells`, `splitCell`, `deleteTable` | `Tab`, `Shift+Tab` |
| [`CodeHighlight`](#syntax-highlighting) from `yurich/code-highlight` | `toggleCodeBlock`, `setCodeLanguage` | — |
| `Heading` | `setHeading`, `removeHeading` | — |
| `OrderedList` | `toggleOrderedList` | — |
| `UnorderedList` | `toggleUnorderedList` | — |
| `Blockquote` | `toggleBlockquote` | — |
| `CodeBlock` | `toggleCodeBlock` | — |
| `TextAlign` | `alignLeft`, `alignCenter`, `alignRight`, `alignJustify` | — |

> `Mod` is `Cmd` on macOS and `Ctrl` on Windows/Linux.

An editor keeps only what its extensions declare. With `extensions: [Bold]`, pasted italic text loses the italic and a pasted heading becomes a paragraph.

### Typing shortcuts

Type the following markers with the corresponding extensions enabled. For block formats, type the marker at the start of a paragraph and press Space.

| Extension | Type | Result |
|---|---|---|
| `Heading` | `#` or `##` + Space | Level 1 or 2 heading |
| `UnorderedList` | `-` + Space | Bulleted list |
| `OrderedList` | `1.` + Space | Numbered list |
| `TaskList` | `[ ]` or `[x]` + Space | Unchecked or checked task |
| `Blockquote` | `>` + Space | Quotation |
| `Bold` | `**Yurich**` | `<strong>Yurich</strong>` |

Undo once to restore the typed markers. Shortcuts wait for IME composition to finish. Pasting text, calling `insertText()` and loading HTML preserve the literal markers. These shortcuts work without the Markdown adapter.

To keep manual formatting commands and disable automatic formatting, use `useEditor({ extensions: [Heading, Bold], inputRules: false })`.

### Automatic links

With `Link` registered, type `https://example.com` and press Space or Enter. The address becomes a link. Pasting a URL over selected text uses the selection as the label. URLs inside code and existing links stay as they are. The same URL checks apply to manual and automatic links.

Set `autoLink: false` to disable automatic links independently of `inputRules`. The commands `setLink` and `removeLink` remain available. Calls to `insertText()` and `replaceSelection()` always insert plain text.

### Command values

```ts
// Heading level 1-6. Other values are ignored.
editor.execute('setHeading', 2);

// Only http:, https: and mailto: addresses are accepted.
// With a selection the text becomes the link; with only a caret the address is inserted as the link text.
editor.execute('setLink', { href: 'https://example.com' });
```

### How commands behave

- At a caret, inline format toggles apply to the text you type next. This also works with custom formats created with `mark()`. Moving the caret returns the toolbar to the formatting at the new position.
- A mark is active only when all of the selected text has it. Toggling a partly bold selection makes all of it bold.
- Removing a mark from part of a marked run keeps the mark on the rest.
- `editor.execute('clearFormatting')` removes inline formatting and links from selected text while preserving block structure. It needs no extension. An app command registered under the same name takes precedence.
- Block commands apply to every selected block. A selection that ends at the very start of a block does not include that block.
- List commands apply to the selected items. Changing or removing the list type of a middle item splits the surrounding list. When you select a parent and its children together, switching list types changes only the parent. The nested list keeps its type and indentation.
- Applying a heading, quote, or code block to an item with only inline content moves it out of the list. If the item contains a paragraph, nested list, or table, the item stays in the list and only the selected text blocks change.

### Checklists

```tsx
import { TaskList } from 'yurich/task-list';

const editor = useEditor({ extensions: [TaskList], initialValue: '<p>Buy apples</p>' });
```

Put the caret in the paragraph and run `editor.execute('toggleTaskList')`. Click the checkbox, press `Mod+Enter`, or run `editor.execute('toggleTaskChecked')`. Read the current item's state with `editor.isActive('toggleTaskChecked')`. Enter starts an unchecked item. Press Enter again on the empty item to leave the list.

HTML stores the state on `<li data-checked="true">`. Use `ul > li[data-checked] { list-style: none }` to hide bullets while keeping list numbers. In this example `editor.getJSON().content[0].content[0]` is a `taskItem` whose `attrs.checked` is a boolean.

`TaskList` alone preserves numbered tasks when loading HTML, pasting rich text, or reading and writing Markdown such as `1. [x] Buy apples`. Register `OrderedList` to create numbered lists with `1.` and Space.

### Tables

```tsx
import { EditorContent, EditorProvider, useEditor } from 'yurich';
import { Table, type TableSize } from 'yurich/table';
import { useToolbarButton } from 'yurich/toolbar';

export function TableEditor() {
  const editor = useEditor({ extensions: [Table] });
  const size: TableSize = { rows: 2, columns: 3 };
  const insert = useToolbarButton(editor, 'insertTable', size);

  return (
    <EditorProvider editor={editor}>
      <button {...insert}>Insert table</button>
      <EditorContent ariaLabel="Article body" />
    </EditorProvider>
  );
}
```

The button focuses the editor on first use. To insert a table directly, place the caret outside a table in the editor and call `editor.execute('insertTable', size)`. Omit the size for a 2 × 2 table.

The caret starts in the first cell. Use `editor.isActive('table')` to check whether the selection is in a table. Tab and Shift+Tab move between cells. Tab in the last cell adds a row and moves to its first cell.

| Action | Command |
| --- | --- |
| Insert beside the current cell | `addRowBefore`, `addRowAfter`, `addColumnBefore`, `addColumnAfter` |
| Remove a row, column or table | `deleteRow`, `deleteColumn`, `deleteTable` |
| Merge a rectangular selection | `editor.execute('mergeCells')` |
| Merge the current cell with the next cell | `editor.execute('mergeCells', { rows: 1, columns: 2 })` |
| Restore separate cells and keep the content at the top left | `editor.execute('splitCell')` |

For toolbar buttons, use `useToolbarButton(editor, 'mergeCells')` and `useToolbarButton(editor, 'splitCell')`. Merge becomes available when two or more selected cells form a rectangle. Split becomes available in a merged cell. A caret alone cannot merge cells unless you pass a size.

Merging keeps each populated cell on a separate line, reading left to right and then top to bottom. Formatting and images move with the text. Empty cells add no blank lines. Undo restores the original cells.

Deleting a selection that spans part of a table and a paragraph outside it removes only the selected text and keeps the cells. This rule excludes selections containing the entire table.

Save HTML to preserve `rowspan` and `colspan`. A table at the start of the document appears at `editor.getJSON().content[0]`. A `<caption>` appears as a `tableCaption` child. Markdown exports it as text above the table. The sections (`tableHead`, `tableBody`, `tableFoot`) contain `tableRow` nodes. Each `tableCell` or `tableHeader` stores spans greater than one in `attrs.rowSpan` and `attrs.colSpan`.

### Syntax highlighting

```tsx
import { CodeHighlight } from 'yurich/code-highlight';

const editor = useEditor({ extensions: [CodeHighlight], initialValue: '<pre>const price = 5</pre>' });
```

With the caret in the code, run `editor.execute('setCodeLanguage', 'ts')`. The command converts all selected paragraphs to code blocks. `editor.isActive('setCodeLanguage', 'ts')` checks the entire selection and recognizes `typescript` as the same language as `ts`. `toggleCodeBlock` works with this extension alone. An unlabeled block uses JavaScript. TypeScript, JSON, HTML, XML, CSS and Python are also supported. Unknown languages remain editable without colors.

The optional module bundles the highlighter. Browsers with CSS Custom Highlight show colors without extra markup. Override the `--yurich-keyword`, `--yurich-name`, `--yurich-type`, `--yurich-attr`, `--yurich-number`, `--yurich-string` and `--yurich-comment` colors on the editor. The example saves `<pre data-language="ts">` in HTML and `'ts'` at `editor.getJSON().content[0].attrs.language`.

### Autocomplete and mentions

Requires Yurich 0.6 or later. Register `Mention.configure({ items })` from `yurich/suggestion` and render one `SuggestionList` next to the editor. Type `@` and press Enter to insert `@June`.

```tsx
import { EditorContent, EditorProvider, Heading, useEditor } from 'yurich';
import { Mention, SlashCommands, Suggestion, SuggestionList } from 'yurich/suggestion';

const extensions = [
  Mention.configure({ items: [{ id: '42', label: 'June' }, { id: '7', label: 'John Smith' }] }),
  Heading,
  SlashCommands({ items: [{ label: 'Heading 2', command: 'setHeading', value: 2 }] }),
  Suggestion({
    trigger: ':',
    items: [{ label: 'Wave', emoji: '👋' }],
    onSelect: (editor, item) => editor.insertText(item.emoji),
  }),
];

export function MessageEditor() {
  const editor = useEditor({ extensions });
  return (
    <EditorProvider editor={editor}>
      <EditorContent ariaLabel="Message" />
      <SuggestionList editor={editor} ariaLabel="Suggestions" />
    </EditorProvider>
  );
}
```

1. Press Backspace directly after `@June`. The name and `@` disappear together and the list stays closed. Undo restores the mention and its ID.
2. On an empty line, type `/he` and choose **Heading 2**. The query disappears and the block becomes a heading.
3. Type `:wa` at the start of a word. Choose **Wave** to insert 👋. Use ↑ and ↓ to move, Enter to accept or Escape to keep what you typed. You can also click or tap an option.

| Situation | Behavior |
| --- | --- |
| Local search | Pass an array of labels and IDs. Matching ignores case. Type `@John` and choose **John Smith** to insert `@John Smith`. Typing a space ends the search. IDs must be nonblank strings or finite numbers. |
| Remote search | Pass `items: (query, signal) => searchPeople(query, signal)` to `Mention.configure` or `Suggestion`. Return an array or a promise of one. Forward `signal` to `fetch` to cancel the request when the query changes or the menu closes. |
| React updates | Inline functions work without `useCallback`. A re-render keeps the current request and results. The next query uses the latest function. To reset search while preserving the draft, keep `useEditor` in the parent and change the React `key` only on `SuggestionList` or your custom menu. |
| Triggers | Start a word with the trigger. Email addresses, links, code and unfinished IME composition do not open suggestions. The longest matching trigger wins. Slash commands only open at line start and hide unavailable commands. |
| Manual insertion | Register `Mention` alone and call `editor.execute('insertMention', { id: '42', label: 'June' })`. No menu or search service is required. |
| Disable search | Keep `Mention` registered to preserve existing IDs without offering suggestions. Removing the extension makes names editable and removes their IDs without adding an undo step. If IME composition is in progress, this waits until it ends. |
| Storage | Save HTML to retain the ID. A first mention in an empty document has `getJSON().content[0].content[0].text` equal to `'@June'` and `marks[0].attrs['data-mention-id']` equal to `'42'` on that text node. IDs are strings in HTML and JSON. Markdown and plain text preserve the visible name only. |
| Length | `getCharacterCount()` and `maxLength` count the visible label including `@`. A choice that exceeds the limit leaves the query in place. If a paste cuts through a name, the visible prefix becomes plain text. |

A custom `span` mark can coexist with `Mention` in either registration order. A span with a nonblank `data-mention-id` and a single text node containing `@` followed by a name takes precedence over custom formatting.

Treat mention IDs and labels from pasted or loaded content as untrusted. Check the ID, authorization and displayed name on the server before notifying anyone. The extension itself sends no notifications.

#### Custom suggestion list

Style the buttons with `[role="option"][aria-selected="true"]`. For custom markup, replace `SuggestionList` with a component that calls `useSuggestion(editor)` once per editor. The hook returns `null` when closed.

```tsx
import type { EditorInstance } from 'yurich';
import { useSuggestion } from 'yurich/suggestion';

function PeopleList({ editor }: { editor: EditorInstance }) {
  const menu = useSuggestion(editor);
  if (!menu) return null;
  if (menu.loading) return <p role="status">Searching…</p>;
  if (menu.error) return <p role="status">Search failed</p>;
  return (
    <div {...menu.listProps} aria-label="Suggestions">
      {menu.items.map((item, index) => (
        <button key={index} type="button" {...menu.getItemProps(index)}>
          {item.label}
        </button>
      ))}
    </div>
  );
}
```

`trigger`, `query` and `activeIndex` describe the current search. `select(index)` accepts a result and `close()` dismisses the list. Use `editor.getSelectionRect()` for a floating menu. Keep the list outside the editable element.

### Inline images

Register `Image` from `yurich/image` to insert a picture at the caret. Pass an absolute HTTPS URL as `logoUrl`, put the caret between A and B and click **Insert logo**. The logo appears in the same paragraph. On an empty line it occupies the line by itself.

```tsx
import { EditorContent, EditorProvider, useEditor } from 'yurich';
import { useToolbarButton } from 'yurich/toolbar';
import { Image, type ImageUpdate } from 'yurich/image';

export function LogoEditor({ logoUrl }: { logoUrl: string }) {
  const editor = useEditor({ extensions: [Image], initialValue: '<p>AB</p>' });
  const insertLogo = useToolbarButton(editor, 'insertImage', {
    src: logoUrl, alt: 'Company logo', width: 32,
  });
  const resize = useToolbarButton(editor, 'updateImage', {
    width: 48, height: null,
  } satisfies ImageUpdate);
  const remove = useToolbarButton(editor, 'removeImage');

  return (
    <EditorProvider editor={editor}>
      <button {...insertLogo}>Insert logo</button>
      <button {...resize}>48 px</button>
      <button {...remove}>Remove image</button>
      <EditorContent ariaLabel="Article body" />
    </EditorProvider>
  );
}
```

In `editor.getJSON().content[0].content[1]`, the image node has `type: 'image'` and an `attrs` object with `src`, `alt` and `width: '32'`. Images and alt text are omitted from `getText()`. For `getCharacterCount()`, `maxLength` and `getWordCount()`, an image separates the text on either side without using any of the character budget. Line breaks still count. An image alone makes `isEmpty()` return `false`.

Click or tap the image and drag a corner with the mouse or a finger. The preview keeps the original aspect ratio. Releasing the handle saves the width in pixels and clears any fixed height. Press Escape to cancel. One undo restores the previous dimensions.

Use `Image.configure({ resize: false })` to hide the handles. To change their color, set `--yurich-image-accent` on the element wrapping `EditorContent`.

The **48 px** and **Remove image** buttons are enabled only when an image is selected. The size button gives keyboard users a way to resize it. Use positive integer pixel sizes. Omitted fields keep their values and `null` clears a dimension. To run these commands directly, call `editor.execute('updateImage', { width: 48, height: null })` or `editor.execute('removeImage')`.

#### Image uploads

Register `Image` to paste a screenshot or drop photos into the editor. Add a file picker to the same toolbar with `pickImage`.

```tsx
const pick = useToolbarButton(editor, 'pickImage');
return <button {...pick}>Choose photos</button>;
```

Choose one or more photos to preview them at the original caret position. Select an existing photo first to replace it. One undo restores the original. Cancelling the picker keeps the selection.

If your app already has the files, call `editor.execute('uploadImage', input.files)` at the insertion point. It accepts a `File`, `File[]` or `FileList`. A custom dialog that moves the selection can use `editor.getSelection()` and `editor.restoreSelection(saved)`. For a hosted image, use `insertImage` with its URL.

Picked, pasted and dropped files share the same preview and upload behavior.

Pasting a screenshot uses the image file provided by the browser. When the clipboard also contains HTML with one image per file, Yurich keeps the surrounding formatted text, alt text and dimensions. Files are matched in document order. Images beyond the `maxLength` cutoff are skipped before upload. If the counts differ, the files take priority. When the clipboard contains only HTML, the editor applies its normal image URL policy.

To duplicate a preview, select the image, copy it, move the caret and paste in the same editor. Each copy has its own dimensions and alt text. The copies share one upload. Removing one copy keeps the request active while another copy remains.

| Configuration | When files leave the browser |
| --- | --- |
| `Image` | Never. Previews stay on the device. |
| `Image.configure({ upload })` | Immediately, once per selection, paste, drop or `uploadImage` call. This is the default with an upload handler. |
| `Image.configure({ upload, autoUpload: false })` | When you call `Image.uploadPending(editor)`, once for all remaining files in document order. |

Both modes call `upload(files, signal)` with a `File[]`. Send the files in one request and return an array with one URL or `ImageAttributes` object per file in the same order, even for a single photo.

For manual uploads, call `Image.uploadPending(editor)` from your save or submit handler. For example, select three photos and delete the second before saving. The example below sends only the first and third photos in one request.

```ts
import type { EditorInstance } from 'yurich';
import { Image } from 'yurich/image';

const image = Image.configure({
  autoUpload: false,
  allowSource: url => url.origin === 'https://media.example.com',
  async upload(files, signal) {
    const body = new FormData();
    for (const file of files) body.append('images', file);
    const response = await fetch('/api/images', { method: 'POST', body, signal });
    if (!response.ok) throw new Error('Upload failed');
    return response.json();
  },
});

async function prepareSubmission(editor: EditorInstance) {
  await Image.uploadPending(editor);
  return { html: editor.getHTML(), json: editor.getJSON() };
}
```

For automatic uploads, omit `autoUpload` or set it to `true`. Still call `await Image.uploadPending(editor)` before saving. In both modes it waits for in-flight uploads, skips existing HTTP(S) images, and rejects if a file fails, the operation is cancelled or new local images remain. Keep the form open on failure. Retrying sends only unresolved files. Use `onError(error, file)` for per-file feedback.

Previews use temporary object URLs. They stay editable and are omitted from HTML, JSON and Markdown until the upload succeeds. Resizing a preview or editing its alt text takes precedence over the dimensions and alt text returned by the server. Replacing a preview URL after upload preserves the insertion point of an open file picker and adds no undo step. Configure an upload handler before calling `Image.uploadPending` with local files.

Pass the supplied `AbortSignal` to `fetch`. Removing the last copy of a pending photo, replacing the document, unmounting the field or switching to read-only mode cancels the affected request. If the request included several photos, the others stay local until you retry. Deleting an existing image removes it from the document. Your app controls deletion from storage. Validate permissions, file contents and size on the server.

Yurich checks each returned URL against the current `allowSource` policy. Removing `Image` or tightening `allowSource` removes disallowed remote images without adding an undo step.

## API Reference

See the [API reference](https://leeyujoo.com/yurich/api/) for method signatures, [extensions](https://leeyujoo.com/yurich/api/extensions/), [images](https://leeyujoo.com/yurich/api/image/) and [autocomplete](https://leeyujoo.com/yurich/api/suggestion/).

### `useEditor(options)`

Creates an editor instance that lives as long as the component.

| Option | Type | Default | Description |
|---|---|---|---|
| `extensions` | `Extension[]` | — | Extensions to enable (required) |
| `initialValue` | `string` | `undefined` | Initial HTML content. Read once; replace the content later with `setHTML`. |
| `readOnly` | `boolean` | `false` | Prevent edits while allowing selection, copying and document loading. Responds to changes. |
| `inputRules` | `boolean` | `true` | Apply [typing shortcuts](#typing-shortcuts) for enabled formats. |
| `autoLink` | `boolean` | `true` | Create [automatic links](#automatic-links) with `Link`. |
| `maxLength` | `number` | Unlimited | Limit edits to the [displayed character count](#character-and-word-counts). |
| `onChange` | `(html: string) => void` | `undefined` | Called when the content changes (HTML) |
| `onChangeJSON` | `(json: DocumentJSON) => void` | `undefined` | Called when the content changes (JSON) |
| `sanitize` | `boolean` | `true` | Sanitize the output of `getHTML()` and `onChange`. Read once. |
| `historyLimit` | `number` | `100` | Max undo steps. Read once. |
| `markdown` | `MarkdownAdapter` | `undefined` | Enable the [Markdown methods](#markdown). Read once. |

`onChange` and `onChangeJSON` are called at most once per animation frame. Loading HTML with `setHTML(html, { history: false })` can call them even when the HTML is unchanged.

### `EditorInstance`

| Member | Signature | Description |
|---|---|---|
| `execute` | `(command: string, value?: unknown) => void` | Run a command by name |
| `isActive` | `(name: string, value?: unknown) => boolean` | Whether a command or extension is active at the selection, e.g. `isActive('setHeading', 2)` |
| `focus` | `() => void` | Focus the mounted field |
| `getSelection` | `() => EditorSelection \| null` | Capture the current caret or selection. Returns `null` outside this editor and during composition. |
| `restoreSelection` | `(saved: EditorSelection \| null) => boolean` | Focus and restore the original selection, including its direction. Returns `false` if unavailable. |
| `getSelectedText` | `() => string` | Text in the current DOM range, or `''` |
| `getSelectionRect` | `() => DOMRect \| null` | The current range's viewport bounds, or `null` without a range. A caret can have an empty rectangle. |
| `insertText` | `(text: string) => void` | Insert plain text at the caret or replace the selection, preserving newlines |
| `insertHTML` | `(html: string) => void` | Insert HTML with the same schema and block rules as paste |
| `replaceSelection` | `(text: string) => void` | Replace only an expanded selection with plain text. An empty string deletes it. |
| `getText` | `() => string` | Plain text with newlines between blocks and at soft breaks |
| `getCharacterCount` | `() => number` | Grapheme count including spaces and line breaks |
| `getWordCount` | `() => number` | Word segments containing letters or numbers |
| `isEmpty` | `() => boolean` | Whether the document is free of text, images, tables and tasks. A blank line is empty. Spaces count as text. |
| `clearContent` | `() => void` | Clear the document in one undo step |
| `isEditable` / `setEditable` | `boolean` / `(editable: boolean) => void` | Read or switch editing mode without losing history |
| `getHTML` | `() => string` | The content as sanitized HTML |
| `getJSON` | `() => DocumentJSON` | The content as JSON |
| `setHTML` | `(html: string, options?: { history?: boolean }) => void` | Replace the whole content. See below. |
| `history.undo` / `history.redo` | `() => void` | Undo / redo |
| `history.canUndo` / `history.canRedo` | `() => boolean` | Whether undo / redo is available |
| `subscribe` | `(listener: () => void) => () => void` | Call `listener` on content, selection, mode, history or extension changes. Returns an unsubscribe function. |
| `extensions` | `Extension[]` | Currently registered extensions |
| `revision` | `number` | Increases for content, selection, mode, history or schema changes. Use `useIsActive` for command state. |
| `setOptions` | `(options: Partial<EditorOptions>) => void` | Update options such as `maxLength`. Use `setHTML` to replace content. |
| `el` | `HTMLElement \| null` | The editable element. `null` until `EditorContent` first mounts. |

The instance itself never changes, so reading `editor.isActive(...)` or `editor.history.canUndo()` during render does not re-render the component. Read them through the hooks below.

React manages [mount, unmount and destroy](https://leeyujoo.com/yurich/api/editor-instance/#mount). See [Custom Extensions](#custom-extensions) for formatting methods and [Markdown](#markdown) for `getMarkdown` and `setMarkdown`.

### Character and word counts

```tsx
const editor = useEditor({ extensions: [Bold], maxLength: 500 });
const count = useEditorState(editor, e => e.getCharacterCount());
const words = useEditorState(editor, e => e.getWordCount());
```

`getCharacterCount()` and `maxLength` use the same unit. For `A\n👨‍👩‍👧‍👦` the counter reads 3. Use `getText()` for the original text. JavaScript string length measures UTF-16 code units.

With a nonnegative integer limit, oversized edits are rejected after composition commits. Paste inserts as many complete characters as fit after replacing the selection. Loading a document preserves the supplied content even if it exceeds the limit. You can shorten that document or change formatting without losing the excess text.

Counts are computed on demand and reused when only the selection changes. The counter uses `Intl.Segmenter` for graphemes and word boundaries. Provide a polyfill before using these features in older browsers without this API.

### Editing a selection

Select “Friday” in “The meeting is on Friday.” and capture the selection before moving focus to a dialog. Pass the original object back when the dialog closes.

```ts
const saved = editor.getSelection();
// After the user confirms the dialog:
if (editor.restoreSelection(saved)) {
  editor.replaceSelection('Monday');
}
editor.getText(); // 'The meeting is on Monday.'
```

`saved?.collapsed` is true for a caret. A snapshot belongs to one editor and expires on document edits, replacement, undo or redo. Restoration also fails when the field is unmounted or an IME composition is in progress. The insertion and replacement methods require a selection or caret inside the editor and leave composition alone. Each edit is one undo step.

### Read-only mode

Pass `readOnly` to `useEditor` when React state controls editing. To switch modes directly, call `editor.setEditable(false)` or `editor.setEditable(true)`. If you use both, re-rendering with the same `readOnly` value preserves the last `setEditable()` call. Changing `readOnly` sets the mode again.

Read-only mode blocks typing, pasting, commands, `change`, insertion, clearing, undo and redo. You can still load a document with `setHTML` or the optional `setMarkdown`. Use `useEditorState(editor, e => e.isEditable)` for toolbar controls.

### Replacing the content

`setHTML` replaces the whole document, for content that arrives after the editor is created or for switching to another document.

```ts
editor.setHTML(post.html);                     // one undo step: undo brings back the previous content
editor.setHTML(post.html, { history: false }); // clears the undo history: loading a document, switching documents
```

The HTML goes through the sanitizer and the document rules, and `onChange` is called. Before `EditorContent` first mounts, `setHTML` sets the initial content.

### Toolbar buttons

Import `useToolbarButton` from `yurich/toolbar` and spread the returned props onto a native button. The hook sets `type="button"`, preserves the selection and focuses the editor before running the action. Buttons stay disabled while the editor is read-only or unmounted.

```tsx
const heading = useToolbarButton(editor, 'setHeading', 2);
const clear = useToolbarButton(editor, 'clearFormatting');

return (
  <>
    <button {...heading}>Heading 2</button>
    <button {...clear}>Clear formatting</button>
  </>
);
```

| What you pass | What the hook does |
| --- | --- |
| A toggle such as `'toggleBold'` or `'setHeading', 2` | Sets `aria-pressed` from the active format. This also works for toggles created by `mark()` and `block()`. |
| A one-time action such as `'clearFormatting'` or `'pickImage'` | Omits `aria-pressed`. Clear formatting is enabled only when content is selected. |
| A command that needs a selection | Updates `disabled` automatically. For example, `'removeLink'` needs a link and `'mergeCells'` needs a rectangular selection. |
| A custom action and an optional state selector | Calls `action(editor)` after focusing. Return `{ disabled?: boolean, pressed?: boolean }` from `state(editor)` to control the button. Omit `pressed` for a one-time action. [See the citation example](#custom-extensions). |

To manage focus yourself, use your own handlers and call `editor.execute()` directly. For a dialog, [save and restore the selection](#editing-a-selection).

### `useIsActive`, `useCanUndo`, `useCanRedo`

Each hook subscribes the component to one value and re-renders it only when that value changes. Moving the caret re-renders the buttons whose state flipped and nothing else.

```tsx
const isBold = useIsActive(editor, 'toggleBold');
const isH2 = useIsActive(editor, 'setHeading', 2);
const canUndo = useCanUndo(editor);
const canRedo = useCanRedo(editor);
```

`editor` comes from `useEditor` or `useEditorContext`, so the hooks work inside and outside an `EditorProvider`.

### `useEditorState(editor, selector)`

Use a selector to subscribe to other editor state.

```tsx
const isEmpty = useEditorState(editor, e => e.isEmpty());
```

Return a primitive from the selector. An object is a new value on every change and re-renders every time.

### `EditorProvider` and `useEditorContext`

`EditorProvider` gives the editor to the components below it. `useEditorContext` reads it.

```tsx
<EditorProvider editor={editor}>
  {/* Toolbar, EditorContent, etc. */}
</EditorProvider>
```

### `EditorContent`

Shows the editable area. Must be inside an `EditorProvider`.

| Prop | Type | Description |
|---|---|---|
| `className` | `string` | CSS class for the editable element |
| `placeholder` | `string` | Sets `aria-placeholder` and toggles `data-empty` on the field. Use CSS to show the hint. |
| `ariaLabel` | `string` | Accessible label |
| `ariaDescribedBy` | `string` | ID of a describing element |

The editable element belongs to the editor instance, not to `EditorContent`. Unmounting `EditorContent` and mounting it again keeps the content and the undo history, and `getHTML()`, `getJSON()` and undo keep working in between.

Register [`Image`](#image-uploads) to paste and drop image files. Uploads are optional.

For `<EditorContent className="body" ariaLabel="Article" placeholder="Write here" />`, style the hint in your app. The hint stays outside the document and its history.

```css
.body[data-empty]:not(:focus)::before {
  content: attr(aria-placeholder);
  float: inline-start;
  height: 0;
  pointer-events: none;
  color: #767676;
}
```

### Serializers

Pass an element and the extensions that define its allowed formatting.

```ts
import { toHTML, toJSON, Bold, Link } from 'yurich';

const element = document.createElement('div');
element.innerHTML = '<p><b>Yurich</b></p>';
const html = toHTML(element, [Bold, Link]); // '<p><strong>Yurich</strong></p>'
const json = toJSON(element, [Bold, Link]);
```

## Output Formats

### HTML

```ts
editor.getHTML();
// '<p>Hello <strong>World</strong></p>'
```

### JSON

```ts
editor.getJSON();
```

```json
{
  "type": "doc",
  "content": [
    {
      "type": "paragraph",
      "content": [
        { "type": "text", "text": "Hello " },
        { "type": "text", "text": "World", "marks": [{ "type": "bold" }] }
      ]
    }
  ]
}
```

**Node types:** `paragraph`, `heading` (`attrs.level`), `blockquote`, `codeBlock`, `orderedList`, `unorderedList`, `listItem`, `text`, plus [`image`](#inline-images), [`taskItem`](#checklists) and [table nodes](#tables) with the corresponding extensions. A block with a text alignment carries `attrs.textAlign`.

**Mark types:** `bold`, `italic`, `underline`, `strikethrough`, `code`, `link` (`attrs.href`, plus `attrs.target` and `attrs.rel` when the link opens in a new tab), [`mention`](#autocomplete-and-mentions) (`attrs['data-mention-id']`), and the types of custom marks.

A line break inside a block is a text node `"\n"`.

`getJSON()` reuses the nodes of blocks that did not change between calls. Treat the result as immutable.

### Markdown

Pass `Markdown` from `yurich/markdown` to `useEditor()` to enable `editor.setMarkdown()` and `editor.getMarkdown()`.

```ts
import { Bold, Heading, useEditor } from 'yurich';
import { Markdown } from 'yurich/markdown';

export function useNotes() {
  const editor = useEditor({ extensions: [Heading, Bold], markdown: Markdown });
  function loadNotes() {
    editor.setMarkdown('## Notes\n\n**Hello**', { history: false });
  }
  return { editor, loadNotes };
}
```

Call `loadNotes()` from a button after mounting `EditorContent`. Then `editor.getHTML()` returns `<h2>Notes</h2><p><strong>Hello</strong></p>` and `editor.getMarkdown()` returns `'## Notes\n\n**Hello**'`.

`setMarkdown()` replaces the document through Yurich’s schema and adds one undo step by default. In the browser, calling it before `EditorContent` mounts sets the initial document. `getMarkdown()` writes Markdown directly from the editable DOM and returns an empty string before the first mount. The Markdown lexer ships in the optional entry.

Supported formatting includes headings, bold, italics, strikethrough, links, inline and fenced code, line breaks, blockquotes, and nested lists. With `Image`, Markdown preserves image URLs and alt text outside inline code and code blocks. Save HTML to keep dimensions or images inside code. When `Image` is disabled or a URL is blocked, Markdown import keeps only the alt text. Raw HTML imports as text. Register `TaskList` for task markers, `Table` for pipe tables and `CodeHighlight` for fenced-code languages. Without these extensions, table syntax and task markers stay as text and fence labels are discarded. Markdown uses the first row as a header, flattens cell paragraphs and drops merged-cell spans. Export normalizes the Markdown syntax. List start numbers, alignment, underline, and custom formats can lose their formatting during conversion. Store HTML when you need to preserve editor-specific formatting.

## Custom Extensions

A toggled inline format or block type is one call:

```ts
import { mark, block } from 'yurich';

// <mark>, command `toggleHighlight`, JSON mark type `highlight`
const Highlight = mark({ name: 'highlight', tag: 'mark', shortcut: 'Mod+Shift+H' });

// <aside>, command `toggleCallout`, JSON node type `callout`
const Callout = block({ name: 'callout', tag: 'aside' });
```

The command is `toggle` + the capitalized name. Bind a button with `useToolbarButton(editor, 'toggleHighlight')` or `useToolbarButton(editor, 'toggleCallout')`. These tags survive paste, `initialValue`, undo and `getHTML()`, and appear in `getJSON()`.

For [user mentions](#autocomplete-and-mentions), use `Mention` from `yurich/suggestion`. The custom extension below demonstrates an editable citation with its own ID rules.

```ts
import type { Extension } from 'yurich';

const Citation: Extension = {
  name: 'citation',
  marks: [{
    tag: 'cite',
    type: 'citation',
    attrs: { 'data-id': value => (value && /^\d+$/.test(value) ? value : null) },
  }],
  commands: {
    setCitation(editor, value) {
      if (typeof value === 'string' && /^\d+$/.test(value)) {
        editor.setMark('cite', { 'data-id': value });
      }
    },
    removeCitation: editor => editor.removeMark('cite'),
  },
  isActive: editor => editor.isMarkActive('cite'),
};
```

Register `Citation` in `extensions`. Select a title and press **Work title** to wrap it in `<cite data-id="42">`. With the caret inside a citation, the same button removes the format. The optional third argument sets the button state as the selection changes.

```tsx
import type { EditorInstance } from 'yurich';
import { useToolbarButton } from 'yurich/toolbar';

function CitationButton({ editor }: { editor: EditorInstance }) {
  const citation = useToolbarButton(
    editor,
    e => {
      if (e.isActive('citation')) e.execute('removeCitation');
      else e.execute('setCitation', '42');
    },
    e => {
      const pressed = e.isActive('citation');
      return { pressed, disabled: !pressed && !e.getSelectedText() };
    },
  );
  return <button {...citation}>Work title</button>;
}
```

**`Extension`**

| Field | Type | Description |
|---|---|---|
| `name` | `string` | Unique name |
| `marks` | `MarkSpec[]` | Inline tags: `tag`, JSON `type`, optional `aliases` (tags rewritten to `tag`) and `attrs` |
| `blocks` | `BlockSpec[]` | Block tags: `tag`, JSON `type`, optional `aliases` and fixed JSON `attrs` |
| `blockStyles` | `Record<string, readonly string[]>` | CSS properties allowed on blocks and the values each may take |
| `commands` | `Record<string, CommandFn>` | Command name → `(editor, value) => void` |
| `keyboardShortcuts` | `Record<string, string>` | Key combo → command name |
| `isActive` | `(editor, command?, value?) => boolean` | Returns the active state at the selection. When you bind a custom toggle by name, `useToolbarButton` uses this value for `aria-pressed`. |

Tags are lowercase. An attribute is kept only when the mark declares a rule for it. The rule receives the current value (or `null`) and the element and returns the value to write or `null` to leave the attribute out. For `setMark`, the rule receives an inert element with the proposed attributes and the marked text. The same attribute policy applies to custom extensions and the built-in marks.

**Editor methods for commands**

| Method | Description |
|---|---|
| `toggleMark(tag)` | Add the mark to the selection, or remove it when all of the selection has it. At a caret, toggle the mark for newly typed text. |
| `setMark(tag, attrs?, text?)` | Add or update the mark after validating its attributes. With only a caret, `text` is inserted and marked. |
| `removeMark(tag)` | Remove the mark from the selection. With only a caret, remove the whole mark around it. |
| `isMarkActive(tag)` | Whether all of the selected text has the mark |
| `setBlock(tag)` / `toggleBlock(tag)` | Change the selected blocks to `tag` / toggle between `tag` and paragraph |
| `isBlockActive(tag)` | Whether every selected block is a `tag` |
| `toggleList(tag)` / `isListActive(tag)` | `'ol'`, `'ul'` or `'task'` (with `TaskList`) |
| `setBlockStyle(property, value)` / `getBlockStyle(property)` | A style declared in `blockStyles` |
| `change(edit)` | Run your own DOM edit on `editor.el`. The document is normalized, recorded in history and reported afterwards. |

Formatting methods use the current selection inside this editor. `change(edit)` also supports direct DOM edits without a selection.

## Internals

### Document rules

After every change — typing, paste, a command, or your own edit of `editor.el` — the changed blocks are brought back to these rules:

- The editable element holds only blocks. Loose text is wrapped in `<p>`, and `<div>` lines become `<p>`.
- Every tag is in the schema and written in its canonical form (`<b>` → `<strong>`, `<i>` → `<em>`, `<del>` → `<s>`). Other tags are unwrapped.
- A mark is never nested in itself, never empty, and never split into identical neighbours.
- A list holds only items, is never empty, and is joined with an identical list next to it.

### History

Typing is grouped: keystrokes less than 300ms apart are one undo step. A command or a paste is always a step of its own. Undo and redo restore the selection along with the content.

Restored content goes through the sanitizer. History advances after the replacement has been parsed, validated, and applied.

## Security

HTML from `initialValue`, `setHTML`, `insertHTML`, paste, and undo/redo goes through the sanitizer. `getHTML()` and `onChange` sanitize again on the way out.

Markdown import goes through the same schema and URL checks. Raw HTML is kept as text. Markdown images load only when `Image` is registered and the source passes its URL checks.

The sanitizer rebuilds the content from the schema instead of removing what looks dangerous:

- Only the tags of the enabled extensions come out, plus `<p>` and `<br>`.
- The built-in extensions allow `href`, `target` and `rel` on links and `text-align` on blocks with `TextAlign`. `target` may only be `_blank`, which sets `rel="noopener noreferrer"`.
- `Image` keeps only `src`, `alt`, `width` and `height`. Saved sources must be absolute HTTP or HTTPS URLs without credentials. Restrict remote loads with `Image.configure({ allowSource })` and your application’s `img-src` policy. If you use a content security policy, allow `blob:` in `img-src` for local previews. Only the original editor can restore a preview from clipboard HTML. It checks the file and its object URL. If the browser omits the URL, the editor matches a random identifier on the copied preview against its local copy record. Document imports and URL commands reject object URLs.
- URL attributes on marks require an absolute `http://` or `https://` URL. `href` also accepts `mailto:`. Event handlers, inline HTML attributes such as `srcdoc`, custom-element upgrades using `is`, and multi-URL attributes such as `srcset` are discarded.
- Tags such as `<script>`, `<style>`, `<iframe>`, `<svg>`, `<math>`, `<audio>` and `<video>` are removed with their content. The schema rejects these as output tags even when they are reached through an alias. Custom element names cannot be output tags.
- Other unknown tags are removed but their text is kept. An unknown tag that starts a line in HTML (`<td>`, `<section>`, …) becomes a paragraph.
- Plain text is pasted as text nodes and never parsed as HTML.

`sanitize: false` returns raw HTML from `getHTML()` and `onChange`, still excluding local image previews. Sanitize on the server if you use it.

HTML input, rich-text paste, history restoration and Markdown character references work with `require-trusted-types-for 'script'` and `trusted-types 'none'` in browsers that provide `Document.parseHTML()` and `Element.setHTML()`. HTML input continues to honor the application's default policy when one is configured. Browsers that enforce Trusted Types without those methods still need a default policy for the legacy parsing calls.

## Browser Support

| Browser | Version |
|---|---|
| Chrome | 85+ |
| Firefox | 79+ |
| Safari | 14+ |
| Edge | 85+ |

The optional `yurich/markdown` entry also requires `Array.prototype.at()` and `Object.hasOwn()`, which Chrome and Edge 85 do not provide.

## Development

Use Node.js 24 LTS and [pnpm 12.25.1](https://pnpm.io/installation) for local development, as in CI.

```bash
pnpm install
pnpm dev         # documentation and live demo
pnpm build       # package and bundle size checks
pnpm build:demo  # static documentation site
pnpm lint
pnpm typecheck
pnpm test        # Playwright: Chromium, WebKit, Firefox, and iPhone / Pixel emulation
```

The first test run needs the browsers: `pnpm exec playwright install`.

The package build limits each core entry (ESM and CommonJS) to 14,600 bytes gzip, including any reachable chunks. It also checks that optional extensions, the Markdown parser and the syntax highlighter stay outside the core bundle.

### Finding the implementation

| To change | Start in |
| --- | --- |
| Editor lifecycle and commands | [`src/core/editor.ts`](src/core/editor.ts) and [`src/core/commands.ts`](src/core/commands.ts) |
| Typing, paste, selection, or formatting | [`src/core/input/`](src/core/input/), [`dom/`](src/core/dom/), and [`formatting/`](src/core/formatting/) |
| Document structure and conversion | [`src/core/document/`](src/core/document/), [`html/`](src/core/html/), and [`src/markdown/`](src/markdown/) |
| Built-in formatting or an optional extension | [`src/extensions/built-in/`](src/extensions/built-in/) or the feature folder under [`src/extensions/`](src/extensions/) |
| React components, hooks, or toolbar buttons | [`src/react/`](src/react/), [`hooks/`](src/react/hooks/), and [`toolbar/`](src/react/toolbar/) |

Tests follow the same feature groups. For example, run `pnpm test tests/extensions/table` when editing `src/extensions/table/`. [`scripts/entries.ts`](scripts/entries.ts) maps the published entry points to their source files.

### Documentation site

Documentation sources are in `demo/docs/<locale>/`. The build uses the examples marked in the English Markdown across all languages. Keep the section IDs after translated headings so existing links continue to work.
The feature guides use localized introductions, usage steps, and notes from `feature-guides.md` alongside shared React examples in `demo/examples/feature-guides.ts`.

The site renderer in `demo/documentation/render/` reads HTML fragments from `demo/templates/`. Browser navigation and copy controls live in `demo/client/`. Edit the landing editor in `demo/live/`, example code in `demo/examples/`, and the live preview in `demo/examples/preview/`. Translations for editor controls live in `demo/i18n/editor/` and site labels in `demo/i18n/site/`.

The docs build emits `sitemap.xml`, localized `llms.txt` indexes, and Markdown versions of every document. These files use the package homepage for canonical URLs and the package manifest for the documented version.

## License

MIT
