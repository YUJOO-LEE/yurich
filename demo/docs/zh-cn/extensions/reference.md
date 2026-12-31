# 扩展字段参考 {#reference}

使用这些字段定义 `Extension` 对象。[定义扩展对象](/yurich/extensions/extension-object/) 提供属性验证与自定义命令的示例。

| 字段 | 用途 |
| --- | --- |
| `name` | 唯一的扩展名称 |
| `marks` | 行内标签、JSON 类型、别名及属性规则 |
| `blocks` | 块标签、JSON 类型、别名及固定 JSON 属性 |
| `blockStyles` | 块允许使用的 CSS 属性及值 |
| `commands` | 将命令名映射到接收编辑器实例和值的函数 |
| `keyboardShortcuts` | 将按键组合映射到命令 |
| `isActive` | 返回当前格式的激活状态。按命令名绑定自定义切换按钮时，`useToolbarButton` 使用此值设置 `aria-pressed`。 |

属性规则返回保留的值或 `null`。优先使用 `setMark`、`setBlock`、`setBlockStyle` 等公共编辑方法。需要直接编辑 DOM 时，用 [`editor.change(edit)`](/yurich/api/content/#change) 记录历史并规范化内容。完整列表见[扩展 API](/yurich/api/commands-and-state/)。

[mark(), block(), Extension](/yurich/api/extensions/)
