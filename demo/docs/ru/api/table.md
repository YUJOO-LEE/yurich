# Таблица {#table}

`yurich/table` (v0.7+) · [Руководство](/yurich/features/table/)

`import { Table } from 'yurich/table';`

{{member:insert-table}}

По умолчанию в таблице две строки и два столбца. Для изменения размера укажите положительные целые числа.

Перед прямым вызовом `insertTable` поместите курсор в редакторе за пределами таблицы. С `useToolbarButton(editor, 'insertTable')` первый щелчок по кнопке переводит фокус в редактор.

{{example:grid}}

{{member:merge-cells}}

Объединяет прямоугольное выделение или область заданного размера от текущей ячейки.
Содержимое переносится по строкам начиная с верхней левой ячейки. Текст каждой заполненной ячейки начинается с новой строки, форматирование и изображения сохраняются. Пустые ячейки не добавляют строк.

Без указания размера выделите хотя бы две ячейки. Метод `isActive('mergeCells')` проверяет, можно ли объединить выделенные ячейки, а `isActive('splitCell')` — можно ли разделить текущую ячейку.

На панели инструментов [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) проверяет по выделению, доступны ли `mergeCells` и `splitCell`.

| Действие | Результат |
| --- | --- |
| `addRowBefore` / `addRowAfter` | Добавляет строку выше или ниже текущей ячейки. |
| `addColumnBefore` / `addColumnAfter` | Добавляет столбец слева или справа. |
| `deleteRow` / `deleteColumn` / `deleteTable` | Удаляет строку, столбец или всю таблицу. |
| `splitCell` | Разделяет ячейку. Содержимое остаётся слева вверху. |
| `Tab` / `Shift+Tab` | Tab переходит к следующей ячейке, Shift+Tab возвращается к предыдущей. В последней ячейке Tab добавляет строку. |

| Формат | Результат |
| --- | --- |
| HTML | `rowspan` / `colspan` |
| `<caption>` | `getJSON().content[0]` → `table` → `tableCaption` |
| JSON | `getJSON().content[0]` → `table` → `tableHead` / `tableBody` / `tableFoot` → `tableRow` → `tableHeader` / `tableCell` (`attrs.rowSpan`, `attrs.colSpan`) |
| Markdown | Сохраняйте HTML, чтобы не потерять объединения. Markdown использует первую строку как заголовок и не сохраняет объединения. |
