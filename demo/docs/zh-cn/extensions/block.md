# 创建自定义块 {#block}

用 `block()` 给整个段落添加格式。把光标放在段落里，点击 **{{copy:callout}}**，段落就会变成 `<aside>` 块。

{{example:custom-block}}

## 查看结果 {#result}

在 `editor.getHTML()` 返回的 HTML 中，整个段落变成了一个 `<aside>` 块。

```html
{{copy:calloutResult}}
```

下面是 `editor.getJSON()` 返回的文档中的第一个块。它的 `type` 是 `callout`，即通过 `block()` 注册的名称。

```json
{
  "type": "callout",
  "content": [
    { "type": "text", "text": {{js:calloutSample}} }
  ]
}
```

[验证扩展](/yurich/extensions/verify/)
