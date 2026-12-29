# 验证扩展 {#verify}

在应用中使用新扩展前，验证命令、HTML 保存与读取、JSON 及撤销。

## 验证步骤 {#checks}

1. 在[行内格式示例](/yurich/extensions/mark/)中选中 **Yurich**，点击**{{copy:highlight}}**，确认 HTML 中出现 `<mark>Yurich</mark>`。
2. 用 `getHTML()` 保存并用同一组扩展重新载入，检查标签和属性是否保留。
3. 检查 JSON 输出，并确认撤销操作能恢复此前的文档。
