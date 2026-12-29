# 序列化 {#serializers}

将扩展的 schema 应用到编辑器外部的 HTML 元素。

{{member:to-html}}

返回过滤后的内部 HTML。`Bold` 会把 `<b>` 转换为 `<strong>`。

{{example:to-html}}

{{member:to-json}}

返回文档树，顶层块位于 `doc.content`。请勿修改返回的对象。

{{example:to-json}}

{{member:document-json}}

注册 `Bold` 后，`<p><strong>Yurich</strong></p>` 首段的文本节点带有 `bold` 标记。

{{example:document-json}}

[HTML 和 JSON 输出](/yurich/features/html-and-json/) · [扩展字段](/yurich/extensions/reference/)
