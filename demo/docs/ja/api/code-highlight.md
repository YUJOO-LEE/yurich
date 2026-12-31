# 構文ハイライト {#code-highlight}

`yurich/code-highlight` (v0.7+) · [ガイド](/yurich/features/code-highlight/)

`import { CodeHighlight } from 'yurich/code-highlight';`

{{member:code-language}}

選択したすべてのブロックに言語を設定します。段落はコードブロックに変わります。`isActive` は `ts` と `typescript` などの別名も認識します。

{{example:syntax}}

| 操作 | 結果 |
| --- | --- |
| `toggleCodeBlock` | `<p>` ↔ `<pre>` |
| `setCodeLanguage` | JavaScript, TypeScript, JSON, HTML, XML, CSS, Python |

言語を省略すると JavaScript、未対応の言語では色なしで表示します。

| 書式 | 結果 |
| --- | --- |
| HTML | `<pre data-language="ts">` · 色は編集時だけ表示されます。保存した HTML には言語が残り、色指定のタグは入りません。 |
| JSON | `getJSON().content[0].attrs.language` → `'ts'` (`codeBlock`) |
| CSS | CSS Custom Highlight 非対応のブラウザーでも色なしで編集できます。 |
