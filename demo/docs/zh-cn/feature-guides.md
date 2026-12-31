# 加粗 {#bold}

将 `Bold` 加入 `extensions`，用 `useToolbarButton(editor, 'toggleBold')` 连接按钮。钩子会保留选区并更新按钮的按下状态。

1. 选中 “Yurich” 并点击 **{{copy:bold}}**。输出为 `<strong>Yurich</strong>`。
2. 再次点击可取消。

| 场景 | 行为 |
| --- | --- |
| 快捷键 | 将光标放在文字中，按 `Mod+B` 后输入，新文字会加粗。再按一次可关闭加粗并继续输入。 |
| 部分文字加粗 | 部分加粗的选区会整体变为粗体。 |
| 自动格式 | 输入 `**Yurich**` 后，`Yurich` 会变为粗体。立即撤销一次即可恢复星号。 |

# 斜体 {#italic}

启用 `Italic`，用 `useToolbarButton(editor, 'toggleItalic')` 连接按钮。

1. 选中 “Yurich” 并点击 **{{copy:italic}}**。输出为 `<em>Yurich</em>`。
2. 再次点击同一按钮即可取消格式。

| 场景 | 行为 |
| --- | --- |
| 快捷键 | 将光标放在文字中，按 `Mod+I` 后输入，新文字会以斜体显示。再按一次可关闭斜体并继续输入。 |
| HTML | 输入的 `<i>` 会规范化为 `<em>`。 |

# 下划线 {#underline}

启用 `Underline`，令按钮调用 `toggleUnderline`。

1. 选中 “Yurich” 并点击 **{{copy:underline}}**。结果为 `<u>Yurich</u>`。
2. 再次点击可取消。

| 场景 | 行为 |
| --- | --- |
| 在光标处输入 | 在光标处开启格式后，接下来输入的文字将应用该格式。 |
| 快捷键 | 快捷键是 `Mod+U`。 |
| `Link` | 需要点击后跳转时，请使用 `Link`。 |

# 删除线 {#strikethrough}

启用 `Strikethrough` 并连接 `toggleStrikethrough`。

1. 选中 “Yurich” 并点击 **{{copy:strike}}**。结果为 `<s>Yurich</s>`，文本仍然保留。
2. 再次点击同一按钮即可取消格式。

| 场景 | 行为 |
| --- | --- |
| 在光标处输入 | 在光标处开启格式后，接下来输入的文字将应用该格式。 |
| 快捷键 | 快捷键是 `Mod+Shift+S`。 |
| HTML | 输入的 `<del>` 会规范化为 `<s>`。 |

# 行内代码 {#code}

启用 `Code` 并调用 `toggleCode` 来格式化段落内的短代码。

1. 选中 “fetch()” 并点击 **{{copy:inlineCode}}**。输出包含 `<code>fetch()</code>`。
2. 再次点击同一按钮即可取消格式。

| 场景 | 行为 |
| --- | --- |
| 在光标处输入 | 在光标处开启格式后，接下来输入的文字将应用该格式。 |
| 多行代码 | 多行独立代码请使用[代码块](/yurich/zh-cn/features/code-block/)。 |

# 链接 {#link}

启用 `Link`，调用 `editor.execute('setLink', { href })`。示例打开 URL 输入框并保留选区。

1. 选中 “{{copy:demoLink}}”，点击 **{{copy:addLink}}** 并输入 `https://example.com`。
2. 把光标放进链接后，点击 **{{copy:removeLink}}** 来移除链接。

| 场景 | 行为 |
| --- | --- |
| URL | 支持 `http://`、`https://` 和 `mailto:`。 |
| 未选中文字 | 没有选区时，URL 本身是显示的链接文字。 |
| 自动链接 | 注册 `Link` 后，在网址后按空格或回车，或粘贴网址，即可创建链接。 |
| 粘贴到选区 | 选中文字后粘贴网址可为选中的文字添加链接。 |

# 图片 {#image}

从 `yurich/image` 注册 `Image`，用 `useToolbarButton(editor, 'pickImage')` 绑定文件选择按钮。照片会插入原来的光标位置。如果已有图片地址，请将地址和替代文本传给 `insertImage`。

1. 将光标放在“Yurich”前，点击**{{copy:insertImage}}**。
2. 选中标志后，用鼠标或手指拖动任意一角，即可按原比例缩放。
3. 点击 **{{copy:resizeImage}}** 可将宽度设为 48 像素。点击**{{copy:removeImage}}**移除标志。
4. 点击**{{copy:chooseImages}}**选择照片，或粘贴截图、拖入照片。预览只在编辑器中显示。

| 场景 | 行为 |
| --- | --- |
| 本地预览 | 只注册 `Image` 时，所选、粘贴或拖入的文件都保留在本机。HTML 和 JSON 不包含本地预览。 |
| 自定义选择器 | 直接将 `FileList` 传给 `editor.execute('uploadImage', input.files)`。也可以传入 `File` 或 `File[]`。 |
| 立即上传 | 使用 `Image.configure({ upload })` 后，每次选择、粘贴或拖入图片时，所有文件都会一次传给 `upload(files, signal)`。即使只有一张图片，也请按文件顺序返回网址数组。 |
| 手动上传 | 配置 `autoUpload: false` 后，保存时调用 `Image.uploadPending(editor)`。所有剩余文件会一次传给 `upload(files, signal)`。已删除的照片和已有网址的图片会被跳过。 |
| 保存文档 | 等待 `await Image.uploadPending(editor)` 成功后再保存 `editor.getHTML()`。保存 HTML 可保留图片尺寸。 |
| 取消上传 | 将 `signal` 传给 `fetch`。删除某张图片的最后一个副本会取消整个请求。同一请求中的其他图片可以重新上传。 |
| 允许的来源 | 可用 `allowSource` 限制来源。 |
| 调整大小 | `Image.configure({ resize: false })` 可隐藏四角的控制点。仍可通过 `updateImage` 调整尺寸。 |
| 字符数 | 图片和替代文本不计入 `maxLength`。图片两侧的字符和单词分开计数。 |

# 标题 {#heading}

启用 `Heading` 并给 `setHeading` 传入 1 到 6 的数字。

1. 将光标放进 “{{copy:headingSample}}” 并点 **{{copy:headingTwo}}**，会生成 `{{copy:headingResult}}`。
2. **{{copy:paragraph}}** 恢复段落。

| 场景 | 行为 |
| --- | --- |
| 自动格式 | 在段落开头输入 `#` 或 `##` 并按空格键，即可分别创建一级或二级标题。 |
| 多个块 | 多块选择会作用于每个选中块。 |
| 列表项 | 将纯文本列表项设为标题后，该项会移出列表。如果列表项包含段落、子列表或表格，该项会保留在列表中，只有选中的正文块会改变。 |

# 有序列表 {#ordered-list}

启用 `OrderedList` 并调用 `toggleOrderedList`。

1. 选中两个段落并点击 **{{copy:ordered}}**。将生成包含两个 `<li>` 的 `<ol>`。
2. 选中两项，再次点击同一按钮，恢复为两个段落。

| 场景 | 行为 |
| --- | --- |
| 自动格式 | 在段落开头输入 `1.` 并按空格键，即可开始有序列表。 |
| 列表项 | 只有光标时切换当前项。 |
| 中间的列表项 | 取消中间一项的格式可能会拆分列表。 |
| 嵌套列表 | 同时选中父项和子项后切换列表类型，只有父项会改变。子列表保留原来的类型和缩进。 |

# 无序列表 {#unordered-list}

启用 `UnorderedList` 并调用 `toggleUnorderedList`。

1. 选中 “{{copy:unorderedFirst}}” 和 “{{copy:unorderedSecond}}” 并点击 **{{copy:unordered}}**。将生成包含两个 `<li>` 的 `<ul>`。
2. 选中两项，再次点击同一按钮，恢复为两个段落。

| 场景 | 行为 |
| --- | --- |
| 自动格式 | 在段落开头输入 `-` 并按空格键，即可开始无序列表。 |
| 切换列表类型 | 也可启用 `OrderedList`。转换时只改变选中的列表项。 |
| 嵌套列表 | 同时选中父项和子项后切换列表类型，只有父项会改变。子列表保留原来的类型和缩进。 |

# 任务清单 {#task-list}

`useEditor({ extensions: [TaskList] })`

1. 勾选**{{copy:buy}}**，只有第一项变为已完成。
2. 将光标放在**{{copy:wash}}**末尾并按 Enter，出现一个未勾选的新任务。
3. 在空任务中再按一次 Enter，回到普通段落。

| 操作 | 结果 |
| --- | --- |
| 键盘 | `Mod+Enter` 切换当前任务的完成状态，也可以使用键盘或复选框。 |
| `[ ]` / `[x]` | 在行首输入 `[ ]` 或 `[x]` 后按空格，分别创建未完成或已完成的任务。 |
| Markdown | `- [ ] {{copy:buy}}` → `- [x] {{copy:buy}}` |
| 编号任务 | 只注册 `TaskList` 即可保留 `1. [x] {{copy:buy}}` 的序号和勾选状态。 |

# 表格 {#table}

注册 `Table`，用 `useToolbarButton(editor, 'mergeCells')` 绑定合并按钮。选中至少两个组成矩形的单元格后，按钮才可用。

1. 从 **{{copy:apple}}** 拖到 **{{copy:grapes}}**，选中这两个单元格。点击 **{{copy:mergeCells}}**，两个名称会在同一个单元格中分两行显示。
2. 点击**{{copy:splitCell}}**，第一行恢复为两个单元格。
3. 依次点击**{{copy:addRow}}**和**{{copy:addColumn}}**，表格变为三行三列。

| 操作 | 结果 |
| --- | --- |
| 键盘 | Tab 移到下一格，Shift+Tab 返回上一格。在末格按 Tab 可新增一行。 |
| 跨表格边界删除 | 拖动选中表格的一部分和表格外的段落后，删除操作只会移除选中的文字，保留单元格。选区包含整张表格时不适用。 |
| 保存 | 用 HTML 保存合并信息。Markdown 将首行视为表头，无法保留单元格跨度。 |
| HTML | `rowspan` / `colspan` |

# 语法高亮 {#code-highlight}

要启用语法高亮，只需注册 `CodeHighlight`。它也包含[代码块](/yurich/features/code-block/)功能。

1. 点击 **TypeScript**，普通段落就会变成 TypeScript 代码块。
2. 编辑器中的 `const`、`string` 和 `"{{copy:apple}}"` 会以不同的颜色显示。
3. 点击 **{{copy:codeBlock}}**，原文会恢复为普通段落。

| 操作 | 结果 |
| --- | --- |
| 设置语言 | `setCodeLanguage` 会将选中的段落变成代码块并设置语言，文本内容保持不变。 |
| 语言 | 默认按 JavaScript 着色，未知语言不着色。 |
| HTML | 高亮只显示在编辑器中。保存的 HTML 保留语言，不含着色标签。 |
| CSS | 不支持 CSS Custom Highlight 的浏览器仍可编辑代码，但不显示颜色。 |

# 引用块 {#blockquote}

启用 `Blockquote` 并调用 `toggleBlockquote`。

1. 把光标放进示例段落，点击 **{{copy:quote}}** 后会得到 `{{copy:quoteResult}}`。
2. 再次点击同一按钮即可取消格式。

| 场景 | 行为 |
| --- | --- |
| 自动格式 | 在段落开头输入 `>` 并按空格键，即可创建引用块。 |
| 样式 | 引用样式由应用设置。 |
| 列表项 | 将纯文本列表项设为引用后，该项会移出列表。如果列表项包含段落、子列表或表格，该项会保留在列表中，只有选中的正文块会改变。 |

# 代码块 {#code-block}

启用 `CodeBlock` 并调用 `toggleCodeBlock` 创建 `<pre>`。

1. 在示例段落中点击 **{{copy:codeBlock}}**。结果是 `{{copy:codeBlockResult}}`。
2. 在代码块中粘贴两行纯文本，确认换行仍然保留。

| 场景 | 行为 |
| --- | --- |
| 语法高亮 | 要为代码着色并保存语言，只需注册 [`CodeHighlight`](/yurich/features/code-highlight/)。 |
| 纯文本 | 在块中粘贴纯文本会保留换行。 |

# 文本对齐 {#text-align}

启用 `TextAlign` 并分别连接左、中、右和两端对齐命令。

1. 在示例段落中点击 **{{copy:center}}**。
2. 点击**{{copy:left}}**，文字恢复左对齐。

| 场景 | 行为 |
| --- | --- |
| HTML / JSON | HTML 包含 `style="text-align: center"`，JSON 中的 `attrs.textAlign` 为 `"center"`。 |
| 多个块 | 命令可作用于多个选中的块。 |
| 重新打开 | 载入保存的内容时也要启用 `TextAlign`。 |

# 撤销与重做 {#history}

历史记录内置。用 `useCanUndo` 和 `useCanRedo` 更新按钮状态。

1. 在句末输入 `!`。
2. 点击**{{copy:undo}}**，`!` 消失。
3. 点击**{{copy:redo}}**，`!` 重新出现。

| 场景 | 行为 |
| --- | --- |
| `Mod+Z` | 内容和选区一并恢复。 |
| 历史记录上限 | `historyLimit` 默认 100。本例保留 50 步。 |
| 切换文档 | 用 `setHTML(html, { history: false })` 加载新文档可重置历史。 |

# 粘贴与格式 {#clipboard}

通过注册扩展决定保留的格式。粘贴时会按当前文档规则过滤 HTML。

1. 复制下面的示例并粘贴到编辑器。
2. 粗体和链接会保留，斜体只保留文字。
<div class="clipboard-sample"><p data-clipboard-sample><strong>粗体文字</strong> · <em>斜体文字</em> · <a href="https://example.com/">链接</a></p></div>

| 场景 | 行为 |
| --- | --- |
| 富文本 | 此示例启用了 `Heading`、`Code` 和 `Link`。复制本节标题到下方的功能链接并粘贴，即可保留标题、行内代码和链接。 |
| 纯文本 | 纯文本不会被解析为 HTML。 |
| `Italic` | 启用 `Italic` 可保留斜体。 |

# 输入法组合 {#ime}

使用浏览器的原生 IME，并用 `onChange` 更新 HTML 预览。

1. 输入并确认“{{copy:imeSample}}”，再检查预览。
2. 确认编辑器和 HTML 输出中都显示“{{copy:imeSample}}”。

| 场景 | 行为 |
| --- | --- |
| 输入法组字 | 编辑器在组合期间暂停文档规范化。 |
| 预览 | 将预览放在编辑区之外。 |
| 编辑时 | 每次变化后调用 `setHTML` 会替换整个文档。 |

# 自动补全 {#suggestion}

注册 `yurich/suggestion` 中需要的扩展，在 `EditorContent` 旁放置一个 `SuggestionList`。

1. 输入 `@` 后按 Enter，编辑器会插入 `@{{copy:person}}`。按一次 Backspace 即可删除整个提及。
2. 在空行开头输入 `/`，选择 **{{copy:headingTwo}}**，然后输入文字查看标题效果。
3. 输入空格和 `:`，用 ↓ 和 Enter 选中 🎉，也可以直接点按。

| 场景 | 行为 |
| --- | --- |
| ↑ ↓ · Esc · IME | 用 ↑ 和 ↓ 切换选项。Esc 关闭列表并保留输入。输入法确认文字后才会搜索。 |
| 按姓名搜索 | 传入数组后，输入 `@John` 即可找到并选择 `John Smith`。输入第一个空格时搜索结束。 |
| 服务端搜索 | 将 `items(query, signal)` 的 `signal` 传给 `fetch`。重新渲染时搜索会继续。更改搜索词或关闭列表时会取消请求。 |
| 自定义列表 | 自定义列表时用 `useSuggestion(editor)` 替换 `SuggestionList`，将 `listProps` 展开到列表上，将 `getItemProps(i)` 展开到每个选项上。 |
| 选中用户后 | 空文档中首个提及的 ID 位于 `getJSON().content[0].content[0].marks[0].attrs['data-mention-id']` → `"42"`. 请在服务器上验证粘贴的 ID 和权限。 |

# 导出 HTML 和 JSON {#html-and-json}

通过 `getHTML()` 保存可重新打开的文档，用 `getJSON()` 读取结构化输出。

1. 点击 **{{copy:export}}**。
2. 回调会收到 HTML 和带 `bold` 标记的 JSON。

| 场景 | 行为 |
| --- | --- |
| JSON | 将 JSON 视为不可变。 |
| 重新打开 | 载入文档请用 HTML，见[保存和恢复](/yurich/zh-cn/#save-and-restore-html)。 |

# 订阅 React 状态 {#react-state}

用 `useEditorState` 的 selector 读取由编辑器派生的值。

1. “{{copy:stateSample}}”的初始长度为 {{copy:stateLength}}。
2. 在末尾按 Enter 键，长度会增加 1。

| 场景 | 行为 |
| --- | --- |
| 字符数 | `getCharacterCount()` 和 `maxLength` 的计数规则一致。`👍🏽`、`👨‍👩‍👧‍👦` 和换行符各算一个字符。 |
| 简单值 | 简单指示器返回数字或字符串。 |
| 工具栏按钮 | 使用 `useToolbarButton` 绑定命令按钮，用 `useCanUndo` 和 `useCanRedo` 判断是否可以撤销或重做。 |
