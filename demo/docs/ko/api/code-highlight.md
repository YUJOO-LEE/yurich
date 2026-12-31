# 코드 구문 강조 {#code-highlight}

`yurich/code-highlight` (v0.7+) · [가이드](/yurich/features/code-highlight/)

`import { CodeHighlight } from 'yurich/code-highlight';`

{{member:code-language}}

선택한 모든 블록에 언어를 적용합니다. 일반 문단은 코드 블록으로 바뀝니다. `isActive`는 `ts`와 `typescript`처럼 같은 언어의 별칭을 인식합니다.

{{example:syntax}}

| 동작 | 결과 |
| --- | --- |
| `toggleCodeBlock` | `<p>` ↔ `<pre>` |
| `setCodeLanguage` | JavaScript, TypeScript, JSON, HTML, XML, CSS, Python |

언어를 지정하지 않으면 JavaScript 기준으로 색을 입힙니다. 모르는 언어는 색 없이 표시합니다.

| 서식 | 결과 |
| --- | --- |
| HTML | `<pre data-language="ts">` · 편집 화면에서만 구문에 색을 입힙니다. 저장한 HTML에는 언어가 남고 색상용 태그는 들어가지 않습니다. |
| JSON | `getJSON().content[0].attrs.language` → `'ts'` (`codeBlock`) |
| CSS | CSS Custom Highlight를 지원하는 브라우저에서 색상이 보입니다. 지원하지 않는 환경에서도 코드 편집은 가능합니다. |
