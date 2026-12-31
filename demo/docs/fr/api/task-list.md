# Liste de tâches {#task-list}

`yurich/task-list` (v0.7+) · [Guide](/yurich/features/task-list/)

`import { TaskList } from 'yurich/task-list';`

{{member:tasks}}

Transformez des paragraphes en tâches et cochez les tâches terminées.

| Action | Résultat |
| --- | --- |
| `toggleTaskList` | `editor.toggleList('task')` |
| `toggleTaskChecked` | Changez l’état de la tâche courante avec la commande, la case ou le clavier. |
| `Mod+Enter` | `editor.execute('toggleTaskChecked')` |

{{example:tasks}}

En début de ligne, tapez `[ ]` ou `[x]` puis une espace pour créer une tâche ouverte ou terminée.

| Format | Résultat |
| --- | --- |
| HTML | `<li data-checked="true">` |
| JSON | `getJSON().content[0].content[0].attrs.checked` → `true` (`taskItem`) |
| Markdown | `- [x] {{copy:buy}}` |
| Tâches numérotées | `TaskList` suffit pour conserver le numéro et la case cochée dans `1. [x] {{copy:buy}}`. |
