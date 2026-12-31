# 扩展 {#extensions}

使用命令前，在 `useEditor({ extensions })` 中注册对应扩展。

## 内置扩展 {#built-in}

`import { Bold, Link, Heading } from 'yurich'`

| 格式 | 命令 |
| --- | --- |
| [`Bold`](/yurich/features/bold/) | `toggleBold` |
| [`Italic`](/yurich/features/italic/) | `toggleItalic` |
| [`Underline`](/yurich/features/underline/) | `toggleUnderline` |
| [`Strikethrough`](/yurich/features/strikethrough/) | `toggleStrikethrough` |
| [`Code`](/yurich/features/code/) | `toggleCode` |
| [`Link`](/yurich/features/link/) | `setLink`、`removeLink` |
| [`Heading`](/yurich/features/heading/) | `setHeading`（数字 1 至 6）、`removeHeading` |
| [`OrderedList`](/yurich/features/ordered-list/) | `toggleOrderedList` |
| [`UnorderedList`](/yurich/features/unordered-list/) | `toggleUnorderedList` |
| [`Blockquote`](/yurich/features/blockquote/) | `toggleBlockquote` |
| [`CodeBlock`](/yurich/features/code-block/) | `toggleCodeBlock` |
| [`TextAlign`](/yurich/features/text-align/) | `alignLeft`, `alignCenter`, `alignRight`, `alignJustify` |

[Image](/yurich/api/image/) · [Mention, SlashCommands, Suggestion](/yurich/api/suggestion/)

[TaskList](/yurich/api/task-list/) · [Table](/yurich/api/table/) · [CodeHighlight](/yurich/api/code-highlight/) (v0.7+)

{{member:mark}}

标签用小写。两个函数都会将 `name` 的首字母大写并加上 `toggle` 前缀来生成命令。

{{example:mark}}

[toggleHighlight](/yurich/extensions/mark/)

{{member:block}}

{{example:block}}

[toggleCallout](/yurich/extensions/block/)

{{member:extension}}

使用这些字段定义 `Extension` 对象。[定义扩展对象](/yurich/extensions/extension-object/) 提供属性验证与自定义命令的示例。

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `name` | `string` | 唯一的扩展名称 |
| `marks?` | `MarkSpec[]` | 行内标签、JSON 类型、别名及属性规则 |
| `blocks?` | `BlockSpec[]` | 块标签、JSON 类型、别名及固定 JSON 属性 |
| `blockStyles?` | `Record<string, readonly string[]>` | 块允许使用的 CSS 属性及值 |
| `commands?` | `Record<string, CommandFn>` | 将命令名映射到接收编辑器实例和值的函数 |
| `keyboardShortcuts?` | `Record<string, string>` | 将按键组合映射到命令 |
| `isActive?` | `(editor: EditorInstance, command?: string, value?: unknown) => boolean` | 返回当前格式的激活状态。按命令名绑定自定义切换按钮时，`useToolbarButton` 使用此值设置 `aria-pressed`。 |

[Extension](/yurich/extensions/reference/) · [editor.execute()](/yurich/api/commands-and-state/#execute)
