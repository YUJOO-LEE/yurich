# React 组件 {#react-components}

用 `EditorProvider` 共享实例，用 `EditorContent` 显示编辑区。

{{member:editor-provider}}

将 `useEditor()` 的返回值传给 `editor`。子组件可用 `useEditorContext()` 获取。

{{example:editor-provider}}

{{member:editor-content}}

使用同一实例重新挂载时保留内容和历史记录。只需注册 `Image` 即可粘贴或拖放图片文件。

**`EditorContentProps`**

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `className?` | `string` | 编辑区的 CSS 类。 |
| `ariaLabel?` | `string` | 编辑区的无障碍名称。 |
| `ariaDescribedBy?` | `string` | 帮助文本元素的 ID。 |
| `placeholder?` | `string` | 为空时用 CSS 显示的提示。 |

{{example:editor-content}}

`placeholder` 设置输入框的 `aria-placeholder`。没有文字、图片、表格或任务项时，输入框还会带有 `data-empty`。使用 CSS 显示提示。

```css
.body[data-empty]:not(:focus)::before {
  content: attr(aria-placeholder);
  float: inline-start;
  height: 0;
  pointer-events: none;
  color: #767676;
}
```

[快速开始](/yurich/#quick-start)
