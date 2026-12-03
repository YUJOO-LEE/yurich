# 创建行内格式 {#mark}

用 `mark()` 给一行中的部分文字添加格式。选中 **Yurich** 后点击 **{{copy:highlight}}**，选中的单词会被包在 `<mark>` 中。

{{example:custom-mark}}

## 查看结果 {#result}

在 `editor.getHTML()` 返回的 HTML 中，只有 **Yurich** 被 `<mark>` 标签包裹。

```html
{{copy:highlightResult}}
```

下面是 `editor.getJSON()` 返回的文档树中 **Yurich** 对应的文本节点。`marks` 数组中的 `highlight` 是通过 `mark()` 注册的格式名称。

```json
{
  "type": "text",
  "text": "Yurich",
  "marks": [{ "type": "highlight" }]
}
```

标签名使用小写字母。`mark()` 支持用 `aliases` 指定等效的输入标签。

[验证扩展](/yurich/extensions/verify/)
