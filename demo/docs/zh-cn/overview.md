# 关于 Yurich {#overview}

Yurich 是用于帖子、评论和表单的 React 富文本编辑器。按需选择格式，在应用里搭建工具栏，并将内容保存为 HTML。

## 搭建适合页面的工具栏 {#highlights}

在使用 React 18 或更新版本的应用中运行 `npm install yurich`。Yurich 使用项目中已有的 `react` 和 `react-dom`，不会引入其他运行时库。

评论框可以从 `Bold` 和 `Link` 开始，把它们接到自己的按钮上。控件和样式由应用决定。 [试用加粗按钮](/yurich/features/bold/)

## 输入的内容如何处理？ {#core}

### 保存当前编辑的 HTML

浏览器直接修改 `contentEditable` 元素里的 HTML。Yurich 通过 Selection API 找到选区并应用格式。这份 HTML 就是文档，提交表单时用 `getHTML()` 读取。 格式命令直接修改 DOM，无需调用 `document.execCommand`。 [查看 HTML 保存](/yurich/#submit-html)

### 决定粘贴时保留哪些格式

启用的扩展决定允许的 HTML。只启用 `Bold` 时，粘贴的标题变成段落，粗体仍会保留。加载草稿和清理后导出 HTML 时也使用这些规则。 [试粘贴带格式文本](/yurich/features/clipboard/)

### 支持键盘和输入法

编辑区是无障碍的多行文本框，也支持扩展的快捷键。用 `ariaLabel` 命名编辑区。工具栏钩子会自动为切换按钮设置 `aria-pressed`。输入法组字期间，Yurich 会等到组字结束再整理内容。 [查看输入法行为](/yurich/features/ime/)

## 点击加粗按钮之后 {#architecture}

注册 `Bold` 后，编辑器可以执行 `toggleBold` 并在文档中使用 `<strong>`。

1. **React 应用** 工具栏调用 `toggleBold`。
2. **Yurich 核心** 命令读取选区并应用加粗格式。
3. **可编辑 DOM** 选中的文字被包在 `<strong>` 中。

| 应用前 | 应用后 |
| --- | --- |
| `<p>你好 Yurich</p>` | `<p>你好 <strong>Yurich</strong></p>` |

Yurich 将编辑和选区记录到历史中。工具栏可以用 `useToolbarButton` 检查选区是否已加粗。

## 在应用中使用 {#design}

### 文章表单

为正文注册 `Bold` 和 `Link`。提交时用 `getHTML()` 读取正文，再与其他字段一起发送给 API。[试用表单示例](/yurich/#submit-html)。

### 发布工具中的提示框

用 `block()` 注册 `aside` 块，把命令连到工具栏按钮。保存并重新打开文档后，提示框仍能保留。[编写自定义扩展](/yurich/extensions/block/)。

## 适用场景 {#fit}

Yurich 可用于需要自定义界面的表单、评论框和发布工具。编辑器需要在浏览器中挂载 DOM，存储和同步由应用处理。

[API 参考](/yurich/api/)
