# 체크리스트 {#task-list}

`yurich/task-list` (v0.7+) · [가이드](/yurich/features/task-list/)

`import { TaskList } from 'yurich/task-list';`

{{member:tasks}}

문단을 체크리스트로 바꾸고 끝낸 항목에 체크합니다.

| 동작 | 결과 |
| --- | --- |
| `toggleTaskList` | `editor.toggleList('task')` |
| `toggleTaskChecked` | 현재 항목의 완료 상태를 바꿉니다. 체크박스나 키보드로도 바꿀 수 있습니다. |
| `Mod+Enter` | `editor.execute('toggleTaskChecked')` |

{{example:tasks}}

줄 맨 앞에 `[ ]` 또는 `[x]`를 쓰고 공백을 입력하면 각각 미완료, 완료 항목으로 바뀝니다.

| 서식 | 결과 |
| --- | --- |
| HTML | `<li data-checked="true">` |
| JSON | `getJSON().content[0].content[0].attrs.checked` → `true` (`taskItem`) |
| Markdown | `- [x] {{copy:buy}}` |
| 번호가 있는 할 일 | `TaskList`만 등록해도 `1. [x] {{copy:buy}}`의 번호와 체크 상태가 유지됩니다. |
