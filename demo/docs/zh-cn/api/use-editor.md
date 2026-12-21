# React 钩子 {#use-editor}

从 `yurich` 导入钩子，在 React 组件的顶层调用。

{{member:use-editor-hook}}

在组件生命周期内返回同一个实例。

| 选项 | 类型 | 说明 |
| --- | --- | --- |
| `extensions` | `Extension[]` | 必填的扩展列表。 |
| `initialValue?` | `string` | 仅初始化时读取的 HTML。 |
| [`readOnly?`](/yurich/api/editor-instance/#set-editable) | `boolean` | 禁用编辑，后续更改也会生效。 (默认值 `false`) |
| [`onChange?`](/yurich/api/events/#on-change) | `(html: string) => void` | 接收更新后的 HTML。 |
| [`onChangeJSON?`](/yurich/api/events/#on-change-json) | `(json: DocumentJSON) => void` | 接收更新后的文档树。 |
| `sanitize?` | `boolean` | 过滤输出的 HTML。 (默认值 `true`) |
| `historyLimit?` | `number` | 最大撤销步数。 (默认值 `100`) |
| [`markdown?`](/yurich/api/editor-instance/#get-markdown) | `typeof Markdown` | 启用 Markdown 导入和导出。 |

{{example:use-editor-hook}}

{{member:use-editor-context}}

返回最近的 `EditorProvider` 的编辑器。在其外部调用会抛出错误。

{{example:use-editor-context}}

{{member:use-editor-state}}

选定值变化时重新渲染。每次都返回新对象会导致额外渲染。

{{example:use-editor-state}}

{{member:use-is-active}}

订阅命令或格式的激活状态，用于更新工具栏按钮。

{{example:use-is-active}}

{{member:use-can-undo}}

订阅是否可以撤销。

{{example:use-can-undo}}

{{member:use-can-redo}}

订阅是否可以重做。

{{example:use-can-redo}}

[订阅 React 状态](/yurich/features/react-state/)
