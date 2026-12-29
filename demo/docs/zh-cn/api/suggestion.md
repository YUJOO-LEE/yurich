# 自动补全 {#suggestion}

`yurich/suggestion` (v0.6+) · [指南](/yurich/features/suggestion/) · 每个编辑器只使用一个 `SuggestionList` 或一个 `useSuggestion(editor)`。

{{member:mention}}

注册 `Mention` 后即可直接插入。要用 `@` 搜索，请在 `configure` 中传入 `items`。

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | `string \| number` | 非空白字符串或有限数值。 |
| `label` | `string` | 不含开头 `@` 的名称。 |

{{example:mention}}

{{member:insert-mention}}

在光标处插入完整提及。请在服务器上验证粘贴的 ID 和权限。 HTML 和 JSON 将 ID 存为字符串，Markdown 只保留显示名称。

{{example:insert-mention}}

{{member:suggestion-items}}

数组按 `label` 做不区分大小写的包含匹配。函数接收去掉触发符的查询词并返回要显示的结果。将 `signal` 传给 `fetch` 以取消过期请求。

{{example:suggestion-items}}

{{member:slash-commands}}

在行首输入 `/` 只显示可用命令。请传入数组并注册提供相应命令的扩展。

{{example:slash-commands}}

{{member:suggestion-options}}

触发符不能为空或包含空白。输入第一个空白字符时搜索结束。选择后先删除触发符和查询词，再调用 `onSelect`。

{{example:custom-trigger}}

{{member:suggestion-list}}

有结果时才显示按钮。`ariaLabel` 默认为触发符。

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `editor` | `EditorInstance` | `useEditor()` |
| `className?` | `string` | CSS |
| `ariaLabel?` | `string` | `aria-label` |

{{member:use-suggestion}}

关闭时返回 `null`。自定义列表时展开以下属性，以保留焦点和键盘导航。

| 返回值 | 类型 | 说明 |
| --- | --- | --- |
| `trigger`, `query` | `string` | `@John` → `@`, `John` |
| `items` | `readonly SuggestionItem[]` | 当前结果 |
| `activeIndex` | `number` | 高亮项索引，从 0 开始 |
| `loading` | `boolean` | 正在等待结果 |
| `error?` | `unknown` | 搜索错误 |
| `select` | `(index: number) => void` | 选中结果 |
| `close` | `() => void` | 关闭并保留输入 |
| `listProps` | `object` | `role="listbox"`, `id`, `aria-busy` |
| `getItemProps` | `(index: number) => object` | `role="option"`, `id`, `tabIndex`, `aria-selected`, `onMouseDown`, `onClick` |

{{example:use-suggestion}}

[自动补全](/yurich/features/suggestion/) · [getSelectionRect()](/yurich/api/selection/#get-selection-rect)
