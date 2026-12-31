# Table {#table}

`yurich/table` (v0.7+) · [Guide](/yurich/features/table/)

`import { Table } from 'yurich/table';`

## Table {#insert-table}

`Table: Extension`
`TableSize = { rows: number, columns: number }`
`editor.execute('insertTable', size?: TableSize)`
`editor.isActive('table'): boolean`

Insert a 2 × 2 table by default. Pass positive integers for a different size.

Place the caret in the editor outside a table before calling `insertTable` directly. For a button that also focuses the editor on first use, call `useToolbarButton(editor, 'insertTable')`.

<!-- example:grid -->
```ts
editor.execute('insertTable', { rows: 2, columns: 3 });
editor.execute('mergeCells', { rows: 1, columns: 2 });
editor.execute('splitCell');
```

## mergeCells {#merge-cells}

`editor.execute('mergeCells', size?: TableSize)`
`editor.isActive('mergeCells'): boolean`
`editor.isActive('splitCell'): boolean`

Merge a rectangular selection, or give a size starting at the current cell.
Contents move in row order, starting at the top left. Each populated cell starts on its own line, with formatting and images intact. Empty cells add no blank lines.

Without a size, select at least two cells. Use `isActive('mergeCells')` to check whether they can be merged and `isActive('splitCell')` to check whether the current cell can be split.

For toolbar buttons, [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) checks when `mergeCells` and `splitCell` are available.

| Action | Result |
| --- | --- |
| `addRowBefore` / `addRowAfter` | Add a row above or below the current cell. |
| `addColumnBefore` / `addColumnAfter` | Add a column to the left or right. |
| `deleteRow` / `deleteColumn` / `deleteTable` | Delete the current row, column or whole table. |
| `splitCell` | Split a merged cell. Its content stays in the upper-left cell. |
| `Tab` / `Shift+Tab` | Tab moves to the next cell. Shift+Tab goes back. Tab in the last cell adds a row. |

| Format | Result |
| --- | --- |
| HTML | `rowspan` / `colspan` |
| `<caption>` | `getJSON().content[0]` → `table` → `tableCaption` |
| JSON | `getJSON().content[0]` → `table` → `tableHead` / `tableBody` / `tableFoot` → `tableRow` → `tableHeader` / `tableCell` (`attrs.rowSpan`, `attrs.colSpan`) |
| Markdown | Save HTML to retain merged cells. Markdown treats the first row as the header and cannot store spans. |
