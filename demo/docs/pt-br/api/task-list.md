# Lista de tarefas {#task-list}

`yurich/task-list` (v0.7+) · [Guia](/yurich/features/task-list/)

`import { TaskList } from 'yurich/task-list';`

{{member:tasks}}

Transforme parágrafos em tarefas e marque as concluídas.

| Ação | Resultado |
| --- | --- |
| `toggleTaskList` | `editor.toggleList('task')` |
| `toggleTaskChecked` | Altera o estado da tarefa atual. Também funciona pelo teclado ou pela caixa de seleção. |
| `Mod+Enter` | `editor.execute('toggleTaskChecked')` |

{{example:tasks}}

No início da linha, digite `[ ]` ou `[x]` e um espaço para criar uma tarefa pendente ou concluída.

| Formato | Resultado |
| --- | --- |
| HTML | `<li data-checked="true">` |
| JSON | `getJSON().content[0].content[0].attrs.checked` → `true` (`taskItem`) |
| Markdown | `- [x] {{copy:buy}}` |
| Tarefas numeradas | Basta registrar `TaskList` para manter o número e a marca de conclusão em `1. [x] {{copy:buy}}`. |
