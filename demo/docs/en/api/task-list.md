# Checklist {#task-list}

`yurich/task-list` (v0.7+) · [Guide](/yurich/features/task-list/)

`import { TaskList } from 'yurich/task-list';`

## TaskList {#tasks}

`TaskList: Extension`
`editor.execute('toggleTaskList')`
`editor.execute('toggleTaskChecked')`
`editor.isListActive('task'): boolean`

Turn paragraphs into tasks and check off completed items.

| Action | Result |
| --- | --- |
| `toggleTaskList` | `editor.toggleList('task')` |
| `toggleTaskChecked` | Toggle completion on the current item. This works with the keyboard or a checkbox. |
| `Mod+Enter` | `editor.execute('toggleTaskChecked')` |

<!-- example:tasks -->
```ts
editor.execute('toggleTaskList');
editor.execute('toggleTaskChecked');
const done = editor.isActive('toggleTaskChecked');
```

Enter `[ ]` or `[x]` followed by a space to start an unfinished or completed task.

| Format | Result |
| --- | --- |
| HTML | `<li data-checked="true">` |
| JSON | `getJSON().content[0].content[0].attrs.checked` → `true` (`taskItem`) |
| Markdown | `- [x] {{copy:buy}}` |
| Numbered tasks | `TaskList` alone preserves the number and checked state in `1. [x] {{copy:buy}}`. |
