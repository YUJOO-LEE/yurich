# Coloration syntaxique {#code-highlight}

`yurich/code-highlight` (v0.7+) · [Guide](/yurich/features/code-highlight/)

`import { CodeHighlight } from 'yurich/code-highlight';`

{{member:code-language}}

Définit le langage de tous les blocs sélectionnés. Les paragraphes deviennent des blocs de code. `isActive` reconnaît les alias comme `ts` et `typescript`.

{{example:syntax}}

| Action | Résultat |
| --- | --- |
| `toggleCodeBlock` | `<p>` ↔ `<pre>` |
| `setCodeLanguage` | JavaScript, TypeScript, JSON, HTML, XML, CSS, Python |

Le langage par défaut est JavaScript. Les langages inconnus restent sans coloration.

| Format | Résultat |
| --- | --- |
| HTML | `<pre data-language="ts">` · Les couleurs ne sont visibles que dans l’éditeur. Le HTML conserve le langage sans balises de couleur. |
| JSON | `getJSON().content[0].attrs.language` → `'ts'` (`codeBlock`) |
| CSS | Sans CSS Custom Highlight, le code reste modifiable sans coloration. |
