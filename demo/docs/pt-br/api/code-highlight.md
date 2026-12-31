# Realce de sintaxe {#code-highlight}

`yurich/code-highlight` (v0.7+) · [Guia](/yurich/features/code-highlight/)

`import { CodeHighlight } from 'yurich/code-highlight';`

{{member:code-language}}

Define a linguagem de todos os blocos selecionados. Os parágrafos viram blocos de código. `isActive` reconhece nomes equivalentes como `ts` e `typescript`.

{{example:syntax}}

| Ação | Resultado |
| --- | --- |
| `toggleCodeBlock` | `<p>` ↔ `<pre>` |
| `setCodeLanguage` | JavaScript, TypeScript, JSON, HTML, XML, CSS, Python |

A linguagem padrão é JavaScript. Linguagens desconhecidas aparecem sem realce.

| Formato | Resultado |
| --- | --- |
| HTML | `<pre data-language="ts">` · As cores aparecem só no editor. O HTML salvo mantém a linguagem sem tags de cor. |
| JSON | `getJSON().content[0].attrs.language` → `'ts'` (`codeBlock`) |
| CSS | Sem suporte a CSS Custom Highlight, o código continua editável sem cores. |
