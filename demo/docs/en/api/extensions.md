# Extensions {#extensions}

Register extensions in `useEditor({ extensions })` before calling their commands.

## Built-in extensions {#built-in}

`import { Bold, Link, Heading } from 'yurich'`

| Format | Command |
| --- | --- |
| [`Bold`](/yurich/features/bold/) | `toggleBold` |
| [`Italic`](/yurich/features/italic/) | `toggleItalic` |
| [`Underline`](/yurich/features/underline/) | `toggleUnderline` |
| [`Strikethrough`](/yurich/features/strikethrough/) | `toggleStrikethrough` |
| [`Code`](/yurich/features/code/) | `toggleCode` |
| [`Link`](/yurich/features/link/) | `setLink`, `removeLink` |
| [`Heading`](/yurich/features/heading/) | `setHeading` with a number from 1 to 6, `removeHeading` |
| [`OrderedList`](/yurich/features/ordered-list/) | `toggleOrderedList` |
| [`UnorderedList`](/yurich/features/unordered-list/) | `toggleUnorderedList` |
| [`Blockquote`](/yurich/features/blockquote/) | `toggleBlockquote` |
| [`CodeBlock`](/yurich/features/code-block/) | `toggleCodeBlock` |
| [`TextAlign`](/yurich/features/text-align/) | `alignLeft`, `alignCenter`, `alignRight`, `alignJustify` |

[Image](/yurich/api/image/) · [Mention, SlashCommands, Suggestion](/yurich/api/suggestion/)

[TaskList](/yurich/api/task-list/) · [Table](/yurich/api/table/) · [CodeHighlight](/yurich/api/code-highlight/) (v0.7+)

## mark() {#mark}

`mark(options: { name: string, tag: string, aliases?: string[], shortcut?: string }): Extension`

Use a lowercase tag. Both factories create a command from `toggle` and the capitalized name.

<!-- example:mark -->
```ts
import { mark } from 'yurich';

const Highlight = mark({ name: 'highlight', tag: 'mark', shortcut: 'Mod+Shift+H' });
```

[toggleHighlight](/yurich/extensions/mark/)

## block() {#block}

`block(options: { name: string, tag: string, shortcut?: string }): Extension`

<!-- example:block -->
```ts
import { block } from 'yurich';

const Callout = block({ name: 'callout', tag: 'aside' });
```

[toggleCallout](/yurich/extensions/block/)

## Extension {#extension}

`AttributeRule = (value: string | null, el: Element) => string | null`
`CommandFn = (editor: EditorInstance, value?: unknown) => void`
`MarkSpec = { tag: string, type: string, aliases?: string[], attrs?: Record<string, AttributeRule> }`
`BlockSpec = { tag: string, type: string, aliases?: string[], attrs?: Record<string, unknown> }`

Use these fields to define an `Extension` object. For an example with a validated attribute and custom commands, see [Define an extension](/yurich/extensions/extension-object/).

| Field | Type | Description |
| --- | --- | --- |
| `name` | `string` | Unique extension name. |
| `marks?` | `MarkSpec[]` | Inline tags, JSON types, aliases, and attribute rules. |
| `blocks?` | `BlockSpec[]` | Block tags, JSON types, aliases, and fixed JSON attributes. |
| `blockStyles?` | `Record<string, readonly string[]>` | Allowed CSS properties and values for blocks. |
| `commands?` | `Record<string, CommandFn>` | Map command names to functions that receive an editor and a value. |
| `keyboardShortcuts?` | `Record<string, string>` | Map key combinations to command names. |
| `isActive?` | `(editor: EditorInstance, command?: string, value?: unknown) => boolean` | Reports the active format. When you bind a custom toggle by command name, `useToolbarButton` uses this result for `aria-pressed`. |

[Extension](/yurich/extensions/reference/) · [editor.execute()](/yurich/api/commands-and-state/#execute)
