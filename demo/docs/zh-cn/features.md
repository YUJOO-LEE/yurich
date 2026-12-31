# 功能 {#features}

段落和换行默认可用。要添加粗体、列表或链接等格式，请注册对应的扩展。载入、粘贴和导出内容时也使用同样的规则。

## 行内格式 {#inline-formatting}

| 扩展 | 命令 | 快捷键 |
| --- | --- | --- |
| [`Bold`](/yurich/features/bold/) | `toggleBold` | `Mod+B` |
| [`Italic`](/yurich/features/italic/) | `toggleItalic` | `Mod+I` |
| [`Underline`](/yurich/features/underline/) | `toggleUnderline` | `Mod+U` |
| [`Strikethrough`](/yurich/features/strikethrough/) | `toggleStrikethrough` | `Mod+Shift+S` |
| [`Code`](/yurich/features/code/) | `toggleCode` | |
| [`Link`](/yurich/features/link/) | `setLink`、`removeLink` | |
| [`Image`](/yurich/features/image/) | `pickImage`, `insertImage`, `uploadImage`, `updateImage`, `removeImage` | |

`Mod` 在 macOS 上是 Command，在 Windows 和 Linux 上是 Control。行内格式可应用于选中的文字，也可在光标处开启后应用于接下来输入的文字。若只有部分选区带有格式，切换后整个选区都会带有该格式。

调用 `editor.execute('setLink', value)` 时传入 `{ href: 'https://example.com' }`。有选区时为所选文字添加链接，只有光标时则插入 URL 并将它设为链接。`removeLink` 可以移除选区或光标所在位置的链接。URL 支持 `http://`、`https://` 和 `mailto:` 前缀。

## 块与列表 {#blocks-and-lists}

| 扩展 | 命令 | 输出 |
| --- | --- | --- |
| [`Heading`](/yurich/features/heading/) | `setHeading`（数字 1 至 6）、`removeHeading` | 标题或段落 |
| [`OrderedList`](/yurich/features/ordered-list/) | `toggleOrderedList` | 有序列表 |
| [`UnorderedList`](/yurich/features/unordered-list/) | `toggleUnorderedList` | 无序列表 |
| [`Blockquote`](/yurich/features/blockquote/) | `toggleBlockquote` | 引用块 |
| [`TaskList`](/yurich/features/task-list/) | `toggleTaskList`, `toggleTaskChecked` | 任务清单 |
| [`Table`](/yurich/features/table/) | `insertTable`, `mergeCells`, `splitCell` | 表格 |
| [`CodeHighlight`](/yurich/features/code-highlight/) | `toggleCodeBlock`, `setCodeLanguage` | 语法高亮 |
| [`CodeBlock`](/yurich/features/code-block/) | `toggleCodeBlock` | 预格式化块 |

块命令作用于选中的块。列表命令修改选中的列表项，必要时拆分周围的列表。将纯文本列表项设为标题、引用或代码块后，该项会移出列表。如果列表项包含段落、子列表或表格，该项会保留在列表中，只有选中的正文块会改变。

## 文本对齐 {#text-alignment}

启用 [`TextAlign`](/yurich/features/text-align/) 后可以执行 `alignLeft`、`alignCenter`、`alignRight` 或 `alignJustify`。对齐方式在 HTML 中保存为 `text-align`，在 JSON 中保存为 `attrs.textAlign`。

## 编辑与历史记录 {#editing-and-history}

[撤销与重做](/yurich/features/history/), [粘贴与格式](/yurich/features/clipboard/), [输入法组合](/yurich/features/ime/), [自动补全](/yurich/features/suggestion/)

- Yurich 使用浏览器的文字输入功能，并在输入法组合期间暂停文档规范化。
- 粘贴的 HTML 根据已启用的文档规则过滤。纯文本保持原样。只需注册 `Image` 即可粘贴或拖放图片文件。
- 使用 `editor.history.undo()` 和 `editor.history.redo()`，或使用 `Mod+Z`、`Mod+Shift+Z`、`Mod+Y`。撤销和重做同时恢复内容和选区。
- 用 `useCanUndo(editor)` 和 `useCanRedo(editor)` 更新按钮状态。

## HTML 与 JSON {#html-and-json}

[导出 HTML 和 JSON](/yurich/features/html-and-json/)

- 用 `editor.getHTML()` 或 `onChange` 读取 HTML，用 `initialValue` 或 `editor.setHTML(html)` 载入 HTML。
- 通过 `editor.getJSON()` 或 `onChangeJSON` 获取结构化输出。请将返回的 JSON 视为不可变数据。公共 API 以 HTML 为输入。
- 使用 `toHTML(element, extensions)` 和 `toJSON(element, extensions)` 按指定扩展的规则序列化 DOM 元素。

完整示例见[保存与恢复 HTML](/yurich/#save-and-restore-html)。

## React 集成 {#react-integration}

[订阅 React 状态](/yurich/features/react-state/) · [useToolbarButton](/yurich/api/use-editor/#use-toolbar-button)

- 用 `useEditor` 创建实例，传给 `EditorProvider`，再用 `EditorContent` 挂载编辑区域。
- 在 Provider 内用 `useEditorContext` 获取编辑器，用 `useToolbarButton` 绑定按钮。用 `useIsActive` 订阅当前格式，用 `useEditorState` 订阅计算值。
- 用 `className` 设置编辑区域的样式，用 `ariaLabel` 或 `ariaDescribedBy` 设置名称或描述。

添加格式、块或命令请参阅[自定义扩展](/yurich/extensions/)。完整函数签名见 [API 参考](/yurich/api/)。
