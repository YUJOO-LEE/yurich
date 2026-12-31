# 格式 {#commands-and-state}

执行已注册扩展的命令，查看选区的格式。

{{member:execute}}

按名称执行命令。未知命令会抛出错误。示例需要 `Bold` 和 `Heading`。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `command` | `string` | 要执行的命令名称。 |
| `value?` | `unknown` | 传给命令的值。 |

{{example:execute}}

[`Mention`](/yurich/api/suggestion/#insert-mention) (`yurich/suggestion` v0.6+) · `editor.execute('insertMention', { id: '42', label: '{{copy:person}}' })` → `@{{copy:person}}`

{{member:clear-formatting}}

清除选区内的行内格式和链接，保留文字和块结构。已注册的同名命令优先执行。

{{example:clear-formatting}}

{{member:is-active}}

检查命令或扩展是否处于激活状态。使用 [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) 绑定 React 按钮。只需订阅激活状态时，使用 [`useIsActive`](/yurich/api/use-editor/#use-is-active)。

{{example:is-active}}

{{member:toggle-mark}}

若整个选区都有标记则移除，否则添加。只有光标时切换后续输入的格式。

{{example:toggle-mark}}

{{member:set-mark}}

验证属性后添加或更新标记。只有光标时插入 `text` 并应用标记。

{{example:set-mark}}

{{member:remove-mark}}

移除选区的标记。只有光标时移除包裹光标的整个标记。

{{example:remove-mark}}

{{member:is-mark-active}}

检查整个选区或输入位置是否带有该标记。

{{example:is-mark-active}}

{{member:set-block}}

将选中的块转换为指定标签。`p` 表示段落。

{{example:set-block}}

{{member:toggle-block}}

若所有选中的块都匹配则转回段落，否则应用标签。

{{example:toggle-block}}

{{member:is-block-active}}

检查选中的块是否全部匹配指定标签。

{{example:is-block-active}}

{{member:toggle-list}}

切换有序列表 `ol` 或无序列表 `ul`。 同时选中父项和子项后切换列表类型，只有父项会改变。子列表保留原来的类型和缩进。

[`TaskList`](/yurich/api/task-list/) · `editor.toggleList('task')` · `editor.isListActive('task')`

{{example:toggle-list}}

{{member:is-list-active}}

检查选中的块是否全是指定类型的列表项。 同时选中父子项时，按父项的列表类型判断。

{{example:is-list-active}}

{{member:set-block-style}}

将 `blockStyles` 允许的属性和值应用到选中的块。

{{example:set-block-style}}

{{member:get-block-style}}

读取首个选中块的内联样式。未设置时返回 `null`。

{{example:get-block-style}}

[订阅 React 状态](/yurich/features/react-state/)

[useToolbarButton](/yurich/api/use-editor/#use-toolbar-button) · [useEditorState](/yurich/api/use-editor/#use-editor-state) · [useIsActive](/yurich/api/use-editor/#use-is-active)
