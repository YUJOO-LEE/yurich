# 语法高亮 {#code-highlight}

`yurich/code-highlight` (v0.7+) · [指南](/yurich/features/code-highlight/)

`import { CodeHighlight } from 'yurich/code-highlight';`

{{member:code-language}}

为所有选中的块设置语言。普通段落将转为代码块。`isActive` 能识别 `ts` 和 `typescript` 等别名。

{{example:syntax}}

| 操作 | 结果 |
| --- | --- |
| `toggleCodeBlock` | `<p>` ↔ `<pre>` |
| `setCodeLanguage` | JavaScript, TypeScript, JSON, HTML, XML, CSS, Python |

默认按 JavaScript 着色，未知语言不着色。

| 格式 | 结果 |
| --- | --- |
| HTML | `<pre data-language="ts">` · 高亮只显示在编辑器中。保存的 HTML 保留语言，不含着色标签。 |
| JSON | `getJSON().content[0].attrs.language` → `'ts'` (`codeBlock`) |
| CSS | 不支持 CSS Custom Highlight 的浏览器仍可编辑代码，但不显示颜色。 |
