# 定义扩展对象 {#extension-object}

需要属性、多条命令或自定义激活状态时，使用 `Extension` 对象。下面的示例把数字标识符保存到 `<cite>` 标签上。

选中 **{{copy:citationTitle}}** 并点击 **{{copy:citation}}**。HTML 输出会显示 `<cite data-id="42">{{copy:citationTitle}}</cite>`。 再次点击即可移除格式并保留作品名。

{{example:citation}}

[`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) 的第三个参数用于设置按钮状态。选中文字后，按钮即可用。将光标放在已标记的作品名内，按钮会显示为按下状态，此时点击即可移除格式。

[验证扩展](/yurich/extensions/verify/)
