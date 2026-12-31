# 任务清单 {#task-list}

`yurich/task-list` (v0.7+) · [指南](/yurich/features/task-list/)

`import { TaskList } from 'yurich/task-list';`

{{member:tasks}}

将段落变成待办事项，勾选已完成的任务。

| 操作 | 结果 |
| --- | --- |
| `toggleTaskList` | `editor.toggleList('task')` |
| `toggleTaskChecked` | 切换当前任务的完成状态，也可以使用键盘或复选框。 |
| `Mod+Enter` | `editor.execute('toggleTaskChecked')` |

{{example:tasks}}

在行首输入 `[ ]` 或 `[x]` 后按空格，分别创建未完成或已完成的任务。

| 格式 | 结果 |
| --- | --- |
| HTML | `<li data-checked="true">` |
| JSON | `getJSON().content[0].content[0].attrs.checked` → `true` (`taskItem`) |
| Markdown | `- [x] {{copy:buy}}` |
| 编号任务 | 只注册 `TaskList` 即可保留 `1. [x] {{copy:buy}}` 的序号和勾选状态。 |
