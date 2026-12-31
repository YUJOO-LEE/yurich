# Syntax highlighting {#code-highlight}

`yurich/code-highlight` (v0.7+) · [Guide](/yurich/features/code-highlight/)

`import { CodeHighlight } from 'yurich/code-highlight';`

## CodeHighlight {#code-language}

`CodeHighlight: Extension`
`editor.execute('setCodeLanguage', language: string)`
`editor.isActive('setCodeLanguage', language: string): boolean`

Set the language for all selected blocks. Paragraphs become code blocks. The active state recognizes aliases such as `ts` and `typescript`.

<!-- example:syntax -->
```ts
editor.execute('setCodeLanguage', 'ts');
const active = editor.isActive('setCodeLanguage', 'ts');
```

| Action | Result |
| --- | --- |
| `toggleCodeBlock` | `<p>` ↔ `<pre>` |
| `setCodeLanguage` | JavaScript, TypeScript, JSON, HTML, XML, CSS, Python |

With no language set, colors follow JavaScript. Unknown languages stay plain.

| Format | Result |
| --- | --- |
| HTML | `<pre data-language="ts">` · Syntax colors are editor decorations. The saved HTML keeps the language without color spans. |
| JSON | `getJSON().content[0].attrs.language` → `'ts'` (`codeBlock`) |
| CSS | Only browsers supporting CSS Custom Highlight display the colors. Other browsers keep editable code. |
