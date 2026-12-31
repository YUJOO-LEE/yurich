# 표 {#table}

`yurich/table` (v0.7+) · [가이드](/yurich/features/table/)

`import { Table } from 'yurich/table';`

{{member:insert-table}}

기본값은 2행 2열입니다. 크기를 지정하려면 행과 열의 개수를 양의 정수로 전달하세요.

`insertTable`을 직접 호출하려면 에디터에서 표 밖에 커서를 두세요. `useToolbarButton(editor, 'insertTable')`을 연결하면 버튼을 처음 눌렀을 때 에디터에 포커스가 이동합니다.

{{example:grid}}

{{member:merge-cells}}

직사각형으로 선택한 셀을 합칩니다. 현재 셀부터 합칠 행과 열의 개수를 지정할 수도 있습니다.
왼쪽 위에서 시작해 행 순서대로 내용을 옮깁니다. 셀마다 줄을 나누고 서식과 이미지를 유지합니다. 빈 셀은 줄을 추가하지 않습니다.

크기를 생략하면 두 칸 이상을 선택해야 합니다. `isActive('mergeCells')`는 선택한 칸을 합칠 수 있을 때, `isActive('splitCell')`은 현재 칸을 나눌 수 있을 때만 참입니다.

툴바에서는 [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button)이 `mergeCells`와 `splitCell`을 실행할 수 있는지 판단해 버튼을 활성화합니다.

| 동작 | 결과 |
| --- | --- |
| `addRowBefore` / `addRowAfter` | 현재 셀 위나 아래에 행을 추가합니다. |
| `addColumnBefore` / `addColumnAfter` | 현재 셀 왼쪽이나 오른쪽에 열을 추가합니다. |
| `deleteRow` / `deleteColumn` / `deleteTable` | 현재 행, 현재 열 또는 표 전체를 삭제합니다. |
| `splitCell` | 병합한 셀을 나눕니다. 내용은 왼쪽 위 셀에 남습니다. |
| `Tab` / `Shift+Tab` | Tab으로 다음 셀, Shift+Tab으로 이전 셀로 이동합니다. 마지막 셀에서 Tab을 누르면 새 행이 생깁니다. |

| 서식 | 결과 |
| --- | --- |
| HTML | `rowspan` / `colspan` |
| `<caption>` | `getJSON().content[0]` → `table` → `tableCaption` |
| JSON | `getJSON().content[0]` → `table` → `tableHead` / `tableBody` / `tableFoot` → `tableRow` → `tableHeader` / `tableCell` (`attrs.rowSpan`, `attrs.colSpan`) |
| Markdown | 병합 상태를 보존하려면 HTML로 저장하세요. Markdown에서는 첫 행이 머리글이 되고 병합 정보는 사라집니다. |
