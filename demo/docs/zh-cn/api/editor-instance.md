# 编辑器 {#editor-instance}

使用 `useEditor()` 返回的实例切换编辑模式、读取或替换整篇文档。

{{member:is-editable}}

可编辑时为 `true`。工具栏可用 [useEditorState](/yurich/api/use-editor/#use-editor-state) 订阅变化。

{{example:is-editable}}

{{member:set-editable}}

传入 `false` 后会禁用输入、粘贴、命令、撤销和重做。仍可选择、复制和加载文档，历史记录也会保留。

如果还向 `useEditor` 传入了 `readOnly`，只要它的值不变，重新渲染就会保留 `setEditable()` 设置的模式。更改 `readOnly` 后，新值会生效。

{{example:set-editable}}

{{member:el}}

编辑区的 DOM 元素。首次挂载前为 `null`。

{{example:el}}

{{member:extensions}}

已注册的扩展列表。通过 `name` 读取扩展名。

{{example:extensions}}

{{member:get-html}}

返回文档的 HTML。默认只保留 schema 允许的标签和属性。

{{example:get-html}}

{{member:set-html}}

替换整篇文档。在首次挂载前调用会设置初始内容。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `html` | `string` | 新文档的 HTML。 |
| `options.history?` | `boolean` | 默认为 `true`，将替换记为一次可撤销的操作。传入 `false` 可清空历史记录。 |

{{example:set-html}}

{{member:get-json}}

返回文档树。顶层块按顺序存放在 `doc.content` 中。请勿修改返回的对象。

{{example:get-json}}

[DocumentJSON, NodeJSON, MarkJSON](/yurich/api/serializers/#document-json)

{{member:get-markdown}}

把 `yurich/markdown` 提供的 `Markdown` 注册到 `useEditor` 后即可导出 Markdown。

{{example:get-markdown}}

{{member:set-markdown}}

启用 `Markdown` 后可替换整篇文档。要保留示例中的粗体，还需注册 `Bold`。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `source` | `string` | 新文档的 Markdown。 |
| `options.history?` | `boolean` | 默认为 `true`，将替换记为一次可撤销的操作。传入 `false` 可清空历史记录。 |

{{example:set-markdown}}

[提交和恢复 HTML](/yurich/#save-and-restore-html) · [编辑和历史记录](/yurich/features/history/)

{{member:set-options}}

只更新传入的选项。替换文档请使用 `setHTML()`。 创建编辑器时设置 `initialValue` 和 `historyLimit`。

{{example:set-options}}

[EditorOptions](/yurich/api/use-editor/#use-editor-hook)

{{member:mount}}

React 中由 `EditorContent` 和 `useEditor` 处理。仅在自定义挂载时直接调用。 将编辑元素挂载到 `host`。

{{member:unmount}}

移除编辑元素，保留内容和历史记录以便重新挂载。

{{member:destroy}}

取消待处理通知并释放上传资源。`useEditor` 在清理时调用。
