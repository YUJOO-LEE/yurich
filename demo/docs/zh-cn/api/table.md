# 表格 {#table}

`yurich/table` (v0.7+) · [指南](/yurich/features/table/)

`import { Table } from 'yurich/table';`

{{member:insert-table}}

默认插入两行两列。行数和列数须为正整数。

直接调用 `insertTable` 前，请将光标放在编辑器内的表格外。使用 `useToolbarButton(editor, 'insertTable')` 时，首次点击按钮就会自动聚焦编辑器。

{{example:grid}}

{{member:merge-cells}}

合并矩形选区，也可从当前单元格开始指定行列数。
从左上角开始逐行合并，每个非空单元格的内容另起一行，保留格式和图片。空单元格不会增加空行。

未指定大小时，至少要选中两个单元格。用 `isActive('mergeCells')` 判断能否合并选区，用 `isActive('splitCell')` 判断能否拆分当前单元格。

在工具栏中，[`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) 根据选区自动判断 `mergeCells` 和 `splitCell` 是否可用。

| 操作 | 结果 |
| --- | --- |
| `addRowBefore` / `addRowAfter` | 在当前单元格上方或下方插入行。 |
| `addColumnBefore` / `addColumnAfter` | 在当前单元格左侧或右侧插入列。 |
| `deleteRow` / `deleteColumn` / `deleteTable` | 删除当前行、列或整个表格。 |
| `splitCell` | 拆分后内容保留在左上角单元格。 |
| `Tab` / `Shift+Tab` | Tab 移到下一格，Shift+Tab 返回上一格。在末格按 Tab 可新增一行。 |

| 格式 | 结果 |
| --- | --- |
| HTML | `rowspan` / `colspan` |
| `<caption>` | `getJSON().content[0]` → `table` → `tableCaption` |
| JSON | `getJSON().content[0]` → `table` → `tableHead` / `tableBody` / `tableFoot` → `tableRow` → `tableHeader` / `tableCell` (`attrs.rowSpan`, `attrs.colSpan`) |
| Markdown | 用 HTML 保存合并信息。Markdown 将首行视为表头，无法保留单元格跨度。 |
