# 定义扩展对象 {#extension-object}

需要属性、多条命令或自定义激活状态时，使用 `Extension` 对象。下面的示例把数字标识符保存到 `<cite>` 标签上。

选中 **@Ada** 并点击 **{{copy:mention}}**。HTML 输出会显示 `<cite data-id="42">@Ada</cite>`。

{{example:mention}}

将 `Mention` 注册到扩展列表中。选中文字并调用 `editor.execute('setMention', '42')`。用 `editor.getHTML()` 查看结果，用 `useIsActive(editor, 'mention')` 同步工具栏状态。

[验证扩展](/yurich/extensions/verify/)
