## 快速入门 {#quick-start}

在 React 18 或更高版本的项目中安装 Yurich，然后渲染示例组件。

```sh
npm install yurich
```

{{example:quick-start}}

选中文字，在 macOS 上按 `Cmd+B`，在 Windows 和 Linux 上按 `Ctrl+B`，即可加粗。[添加加粗按钮](/yurich/features/bold/)。

## 提交 HTML 与恢复草稿 {#save-and-restore-html}

提交表单时，用 `getHTML()` 读取编辑器内容。继续编辑已保存的草稿时，用 `setHTML()` 将其载入编辑器。

### 通过表单提交 HTML {#submit-html}

选中**{{articleSelection}}**，点击**{{articleBold}}**，再点击**{{articleSubmit}}**。在**{{articleOutput}}**中查看传给 `onSave` 的 HTML，确认其中有 `<strong>{{articleSelection}}</strong>`。

[运行独立的文章表单示例]({{articleExampleUrl}})，一起体验文本格式设置、HTML 提交和草稿恢复。

{{example:article}}

### 继续编辑已保存的草稿 {#restore-a-draft}

修改草稿后点击**{{draftSave}}**，在**{{draftSavedHTML}}**中查看保存的内容。再做一次修改，然后点击**{{draftRestore}}**，编辑器就会恢复上次保存的内容。点击**{{draftRemove}}**会删除保存的版本，编辑器中的文字会保留。

{{example:persistence}}

- 保存时用 `getHTML()` 读取当前文档。本例在浏览器中存储一份草稿，也可以改为调用 API。
- `initialValue` 在创建编辑器时读取。组件挂载后收到草稿或切换文档时，请调用 `setHTML`。
- 传入 `{ history: false }` 会清空撤销历史。省略该参数时，替换文档本身可以撤销。
- 恢复相同的 HTML 也可能触发 `onChange`。将保存和载入分开，不要在变更回调中把内容写回编辑器。
