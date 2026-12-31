# チェックリスト {#task-list}

`yurich/task-list` (v0.7+) · [ガイド](/yurich/features/task-list/)

`import { TaskList } from 'yurich/task-list';`

{{member:tasks}}

段落をタスクに変えて、完了した項目にチェックを入れます。

| 操作 | 結果 |
| --- | --- |
| `toggleTaskList` | `editor.toggleList('task')` |
| `toggleTaskChecked` | 現在の項目の完了状態を切り替えます。キーボードやチェックボックスも使えます。 |
| `Mod+Enter` | `editor.execute('toggleTaskChecked')` |

{{example:tasks}}

行頭で `[ ]` または `[x]` の後に空白を入れると未完了または完了の項目になります。

| 書式 | 結果 |
| --- | --- |
| HTML | `<li data-checked="true">` |
| JSON | `getJSON().content[0].content[0].attrs.checked` → `true` (`taskItem`) |
| Markdown | `- [x] {{copy:buy}}` |
| 番号付きタスク | `TaskList` だけで `1. [x] {{copy:buy}}` の番号とチェック状態を保持します。 |
