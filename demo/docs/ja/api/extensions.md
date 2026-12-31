# 拡張 {#extensions}

コマンドを使う前に `useEditor({ extensions })` に拡張を登録します。

## 組み込み拡張 {#built-in}

`import { Bold, Link, Heading } from 'yurich'`

| 書式 | コマンド |
| --- | --- |
| [`Bold`](/yurich/features/bold/) | `toggleBold` |
| [`Italic`](/yurich/features/italic/) | `toggleItalic` |
| [`Underline`](/yurich/features/underline/) | `toggleUnderline` |
| [`Strikethrough`](/yurich/features/strikethrough/) | `toggleStrikethrough` |
| [`Code`](/yurich/features/code/) | `toggleCode` |
| [`Link`](/yurich/features/link/) | `setLink`、`removeLink` |
| [`Heading`](/yurich/features/heading/) | `setHeading` に数値 1〜6、`removeHeading` |
| [`OrderedList`](/yurich/features/ordered-list/) | `toggleOrderedList` |
| [`UnorderedList`](/yurich/features/unordered-list/) | `toggleUnorderedList` |
| [`Blockquote`](/yurich/features/blockquote/) | `toggleBlockquote` |
| [`CodeBlock`](/yurich/features/code-block/) | `toggleCodeBlock` |
| [`TextAlign`](/yurich/features/text-align/) | `alignLeft`, `alignCenter`, `alignRight`, `alignJustify` |

[Image](/yurich/api/image/) · [Mention, SlashCommands, Suggestion](/yurich/api/suggestion/)

[TaskList](/yurich/api/task-list/) · [Table](/yurich/api/table/) · [CodeHighlight](/yurich/api/code-highlight/) (v0.7+)

{{member:mark}}

タグは小文字で指定します。どちらも `toggle` に `name` の先頭を大文字にした文字列を付けたコマンドを作ります。

{{example:mark}}

[toggleHighlight](/yurich/extensions/mark/)

{{member:block}}

{{example:block}}

[toggleCallout](/yurich/extensions/block/)

{{member:extension}}

`Extension` オブジェクトを定義するフィールドです。属性の検証やコマンドを登録する例は[拡張オブジェクトを定義する](/yurich/extensions/extension-object/)で確認できます。

| フィールド | 型 | 説明 |
| --- | --- | --- |
| `name` | `string` | 一意の拡張名 |
| `marks?` | `MarkSpec[]` | インラインタグ、JSON のタイプ、別名、属性ルール |
| `blocks?` | `BlockSpec[]` | ブロックタグ、JSON のタイプ、別名、固定 JSON 属性 |
| `blockStyles?` | `Record<string, readonly string[]>` | ブロックに許可する CSS プロパティと値 |
| `commands?` | `Record<string, CommandFn>` | コマンド名をエディターと値を受け取る関数に対応づける |
| `keyboardShortcuts?` | `Record<string, string>` | キーの組み合わせをコマンドに対応づける |
| `isActive?` | `(editor: EditorInstance, command?: string, value?: unknown) => boolean` | 現在の書式の適用状態を返します。カスタムのトグルをコマンド名で設定すると、`useToolbarButton` はこの値を `aria-pressed` に使います。 |

[Extension](/yurich/extensions/reference/) · [editor.execute()](/yurich/api/commands-and-state/#execute)
