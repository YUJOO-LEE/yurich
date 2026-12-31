# Подсветка кода {#code-highlight}

`yurich/code-highlight` (v0.7+) · [Руководство](/yurich/features/code-highlight/)

`import { CodeHighlight } from 'yurich/code-highlight';`

{{member:code-language}}

Задаёт язык всех выделенных блоков. Абзацы превращаются в блоки кода. Метод `isActive` распознаёт синонимы, например `ts` и `typescript`.

{{example:syntax}}

| Действие | Результат |
| --- | --- |
| `toggleCodeBlock` | `<p>` ↔ `<pre>` |
| `setCodeLanguage` | JavaScript, TypeScript, JSON, HTML, XML, CSS, Python |

По умолчанию используется JavaScript. Неизвестные языки отображаются без подсветки.

| Формат | Результат |
| --- | --- |
| HTML | `<pre data-language="ts">` · Цвет виден только в редакторе. HTML сохраняет язык без тегов подсветки. |
| JSON | `getJSON().content[0].attrs.language` → `'ts'` (`codeBlock`) |
| CSS | Без поддержки CSS Custom Highlight код можно редактировать без подсветки. |
