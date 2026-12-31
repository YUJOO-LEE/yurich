# 表 {#table}

`yurich/table` (v0.7+) · [ガイド](/yurich/features/table/)

`import { Table } from 'yurich/table';`

{{member:insert-table}}

既定は 2 行 2 列です。行数と列数には正の整数を指定します。

`insertTable` を直接呼び出す場合は、先にエディター内の表の外にカーソルを置きます。`useToolbarButton(editor, 'insertTable')` を使うと、初回のクリックでエディターにフォーカスが移ります。

{{example:grid}}

{{member:merge-cells}}

選択した矩形を結合します。現在のセルからの行数と列数も指定できます。
左上から行ごとに内容を移します。セルごとに改行し、書式と画像はそのまま残ります。空のセルでは改行しません。

サイズを省略した場合は 2 セル以上を選択します。結合できるかは `isActive('mergeCells')`、現在のセルを分割できるかは `isActive('splitCell')` で確認できます。

ツールバーでは [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) が選択範囲に応じて `mergeCells` と `splitCell` を有効にします。

| 操作 | 結果 |
| --- | --- |
| `addRowBefore` / `addRowAfter` | 現在のセルの上または下に行を追加します。 |
| `addColumnBefore` / `addColumnAfter` | 現在のセルの左または右に列を追加します。 |
| `deleteRow` / `deleteColumn` / `deleteTable` | 現在の行、列、または表全体を削除します。 |
| `splitCell` | 結合を解除し、内容を左上のセルに残します。 |
| `Tab` / `Shift+Tab` | Tab で次のセル、Shift+Tab で前のセルに移動します。最後のセルで Tab を押すと行が増えます。 |

| 書式 | 結果 |
| --- | --- |
| HTML | `rowspan` / `colspan` |
| `<caption>` | `getJSON().content[0]` → `table` → `tableCaption` |
| JSON | `getJSON().content[0]` → `table` → `tableHead` / `tableBody` / `tableFoot` → `tableRow` → `tableHeader` / `tableCell` (`attrs.rowSpan`, `attrs.colSpan`) |
| Markdown | 結合状態を残すには HTML を保存します。Markdown では先頭行が見出しとなり、結合情報が失われます。 |
