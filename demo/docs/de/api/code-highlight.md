# Syntaxhervorhebung {#code-highlight}

`yurich/code-highlight` (v0.7+) · [Anleitung](/yurich/features/code-highlight/)

`import { CodeHighlight } from 'yurich/code-highlight';`

{{member:code-language}}

Die Sprache für alle ausgewählten Blöcke festlegen. Absätze werden zu Codeblöcken. `isActive` erkennt auch Kurzformen wie `ts` für `typescript`.

{{example:syntax}}

| Aktion | Ergebnis |
| --- | --- |
| `toggleCodeBlock` | `<p>` ↔ `<pre>` |
| `setCodeLanguage` | JavaScript, TypeScript, JSON, HTML, XML, CSS, Python |

Ohne Angabe gilt JavaScript. Unbekannte Sprachen bleiben ohne Farben.

| Format | Ergebnis |
| --- | --- |
| HTML | `<pre data-language="ts">` · Die Farben erscheinen nur im Editor. Das HTML enthält die Sprache ohne zusätzliche Farbtags. |
| JSON | `getJSON().content[0].attrs.language` → `'ts'` (`codeBlock`) |
| CSS | Ohne CSS Custom Highlight bleibt der Code ohne Farben bearbeitbar. |
