# 内容编辑 {#content}

在光标处插入内容或替换选区。只读模式和输入法组字期间会忽略编辑操作。

{{member:insert-text}}

插入纯文本并保留换行。HTML 标签按普通文本处理。

{{example:insert-text}}

{{member:insert-html}}

按粘贴时的 schema 过滤 HTML 后插入。此例需要启用 `Bold`。

{{example:insert-html}}

{{member:replace-selection}}

仅替换选中的内容。传入空字符串可删除选区。只有光标时不做更改。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `text` | `string` | 替换选区的纯文本。 |

{{example:replace-selection}}

{{member:get-text}}

返回纯文本，块间和 `<br>` 处使用换行符。

{{example:get-text}}

{{member:get-character-count}}

`getCharacterCount()` 和 `maxLength` 的计数规则一致。`👍🏽`、`👨‍👩‍👧‍👦` 和换行符各算一个字符。

{{example:get-character-count}}

{{member:get-word-count}}

统计 `Intl.Segmenter` 划分出的含有文字或数字的单词片段。

{{example:get-word-count}}

{{member:is-empty}}

没有文字、图片、表格或任务项时返回 `true`。空行视为空，空格算作文字。

{{example:is-empty}}

{{member:clear-content}}

清空文档。撤销一次即可恢复。

{{example:clear-content}}

{{member:change}}

执行 DOM 修改，规范文档结构并记入历史记录。

{{example:change}}

[getHTML](/yurich/api/editor-instance/#get-html) · [setHTML](/yurich/api/editor-instance/#set-html) · [getJSON](/yurich/api/editor-instance/#get-json)
