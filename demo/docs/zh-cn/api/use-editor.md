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

如需在工具栏按钮以外的地方显示当前格式，可订阅其激活状态。

{{example:use-is-active}}

{{member:use-toolbar-button}}

将返回的属性展开到 `<button>` 上。钩子会设置 `type="button"`，在编辑器只读或未挂载时禁用按钮，并在执行命令前保留选区、聚焦编辑器。

| 命令 | 按钮行为 |
| --- | --- |
| `toggleBold`, `setHeading` | 根据当前格式更新 `aria-pressed`。通过 `mark()` 和 `block()` 创建的切换按钮也适用。 |
| `clearFormatting` | 选中内容后才可用。与 `pickImage` 一样，单次操作不会设置 `aria-pressed`。 |
| `removeLink` | 光标或选区位于链接内时可用。 |
| `updateImage`, `removeImage` | 选中图片后可用。 |
| `mergeCells`, `splitCell` | 选中至少两个组成矩形的单元格后可以合并，选中已合并的单元格后可以拆分。 |

为[自定义按钮](/yurich/extensions/extension-object/)传入 `action`，还可以按需传入 `state`。两个函数接收同一个编辑器。编辑器重新获得焦点后才会运行 `action`。

`state` 可返回 `disabled` 来禁用按钮，返回 `pressed` 来设置 `aria-pressed`。单次操作可省略 `pressed`。如需自行管理焦点，请在自己的事件处理函数中调用 `editor.execute()`。

{{example:use-toolbar-button}}

{{member:use-can-undo}}

订阅是否可以撤销。

{{example:use-can-undo}}

{{member:use-can-redo}}

订阅是否可以重做。

{{example:use-can-redo}}

[订阅 React 状态](/yurich/features/react-state/)
