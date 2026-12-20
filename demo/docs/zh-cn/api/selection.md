# 选区 {#selection}

打开对话框前保存选区，关闭后回到原处继续编辑。

{{member:get-selection}}

保存光标位置或选区。请将原对象传回 `restoreSelection()`。

| 返回值 | 说明 |
| --- | --- |
| `EditorSelection` | 当前选区。只有光标时 `collapsed` 为 `true`。 |
| `null` | 选区在编辑器外或输入法正在组字。 |

{{example:get-selection}}

{{member:restore-selection}}

恢复焦点和选择方向。成功时返回 `true`。文档已更改或输入法正在组字时返回 `false`。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `saved` | `EditorSelection \| null` | 同一编辑器的 `getSelection()` 返回的原对象。`null` 不会恢复。 |

{{example:restore-selection}}

{{member:get-selected-text}}

以纯文本返回所选内容，段落间用换行符分隔。未选择文字时返回空字符串。

{{example:get-selected-text}}

{{member:get-selection-rect}}

返回相对于视口的位置和大小。没有选区时为 `null`，只有光标时矩形大小可能为零。

{{example:get-selection-rect}}

{{member:focus}}

将键盘焦点移到已挂载的编辑区。

{{example:focus}}

[replaceSelection](/yurich/api/content/#replace-selection)
