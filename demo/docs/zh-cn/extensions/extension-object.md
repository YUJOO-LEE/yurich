# 定义扩展对象 {#extension-object}

需要属性、多条命令或自定义激活状态时，使用 `Extension` 对象。下面的示例把数字标识符保存到 `<cite>` 标签上。

选中 **{{copy:citationTitle}}** 并点击 **{{copy:citation}}**。HTML 输出会显示 `<cite data-id="42">{{copy:citationTitle}}</cite>`。 再次点击即可移除格式并保留作品名。

{{example:citation}}

将 `Citation` 注册到扩展列表中。选中文字并调用 `editor.execute('setCitation', '42')`。用 `editor.getHTML()` 查看结果，用 `useIsActive(editor, 'citation')` 同步工具栏状态。

[验证扩展](/yurich/extensions/verify/)
