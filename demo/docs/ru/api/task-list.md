# Список задач {#task-list}

`yurich/task-list` (v0.7+) · [Руководство](/yurich/features/task-list/)

`import { TaskList } from 'yurich/task-list';`

{{member:tasks}}

Преобразуйте абзацы в задачи и отмечайте выполненные.

| Действие | Результат |
| --- | --- |
| `toggleTaskList` | `editor.toggleList('task')` |
| `toggleTaskChecked` | Меняет состояние текущей задачи. Можно использовать флажок или клавиатуру. |
| `Mod+Enter` | `editor.execute('toggleTaskChecked')` |

{{example:tasks}}

Введите `[ ]` или `[x]` и пробел в начале строки, чтобы создать открытую или выполненную задачу.

| Формат | Результат |
| --- | --- |
| HTML | `<li data-checked="true">` |
| JSON | `getJSON().content[0].content[0].attrs.checked` → `true` (`taskItem`) |
| Markdown | `- [x] {{copy:buy}}` |
| Задачи с номерами | Достаточно подключить `TaskList`, чтобы сохранить номер и отметку о выполнении в `1. [x] {{copy:buy}}`. |
