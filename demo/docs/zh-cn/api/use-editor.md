# React 钩子 {#use-editor}

在 React 组件的顶层调用钩子。从 `yurich/toolbar` 导入 `useToolbarButton`，从 `yurich` 导入其他钩子。

{{member:use-editor-hook}}

在组件生命周期内返回同一个实例。

| 选项 | 类型 | 说明 |
| --- | --- | --- |
| `extensions` | `Extension[]` | 必填的扩展列表。 |
| `initialValue?` | `string` | 仅初始化时读取的 HTML。 |
| [`readOnly?`](/yurich/api/editor-instance/#set-editable) | `boolean` | 禁用编辑，后续更改也会生效。 (默认值 `false`) |
| `inputRules?` | `boolean` | 输入时自动应用已注册扩展的格式。设置 `inputRules: false` 后仍可使用手动命令。 (默认值 `true`) |
| `autoLink?` | `boolean` | 注册 `Link` 后，在网址后按空格或回车，或粘贴网址，即可创建链接。选中文字后粘贴网址可为选中的文字添加链接。 (`true`) |
| [`maxLength?`](/yurich/api/content/#get-character-count) | `number` | 最大字符数，默认不设上限。粘贴时仅插入剩余字数能容纳的内容。 |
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

{{member:use-toolbar-button}}

将返回的属性展开到 `<button>` 上。钩子会设置 `type="button"`，在编辑器只读或未挂载时禁用按钮，并在执行命令前保留选区、聚焦编辑器。

传入命令名时，钩子还会更新 `aria-pressed`。对于一次性操作，可传入接收已聚焦编辑器的回调函数。若要自行控制焦点，请在自己的事件处理函数中调用 `editor.execute()`。

{{example:use-toolbar-button}}

{{member:use-can-undo}}

订阅是否可以撤销。

{{example:use-can-undo}}

{{member:use-can-redo}}

订阅是否可以重做。

{{example:use-can-redo}}

[订阅 React 状态](/yurich/features/react-state/)
