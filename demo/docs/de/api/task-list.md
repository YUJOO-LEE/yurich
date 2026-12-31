# Checkliste {#task-list}

`yurich/task-list` (v0.7+) · [Anleitung](/yurich/features/task-list/)

`import { TaskList } from 'yurich/task-list';`

{{member:tasks}}

Absätze in Aufgaben umwandeln und erledigte Aufgaben abhaken.

| Aktion | Ergebnis |
| --- | --- |
| `toggleTaskList` | `editor.toggleList('task')` |
| `toggleTaskChecked` | Den Status der aktuellen Aufgabe per Befehl, Tastatur oder Kontrollkästchen wechseln. |
| `Mod+Enter` | `editor.execute('toggleTaskChecked')` |

{{example:tasks}}

Am Zeilenanfang erzeugt `[ ]` oder `[x]` mit anschließendem Leerzeichen eine offene oder erledigte Aufgabe.

| Format | Ergebnis |
| --- | --- |
| HTML | `<li data-checked="true">` |
| JSON | `getJSON().content[0].content[0].attrs.checked` → `true` (`taskItem`) |
| Markdown | `- [x] {{copy:buy}}` |
| Nummerierte Aufgaben | `TaskList` allein erhält die Nummer und das Häkchen in `1. [x] {{copy:buy}}`. |
