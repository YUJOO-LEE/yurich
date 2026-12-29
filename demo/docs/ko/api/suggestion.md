# 자동완성 {#suggestion}

`yurich/suggestion` (v0.6+) · [가이드](/yurich/features/suggestion/) · 에디터마다 `SuggestionList`와 `useSuggestion(editor)` 중 하나만 사용하세요.

{{member:mention}}

`Mention`만 등록하면 명령으로 멘션을 삽입할 수 있습니다. `@`로 검색하려면 `configure`에 `items`를 전달하세요.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `id` | `string \| number` | 비어 있지 않은 문자열 또는 유한한 숫자입니다. |
| `label` | `string` | 앞에 `@`를 붙이지 않은 이름입니다. |

{{example:mention}}

{{member:insert-mention}}

커서 위치에 멘션을 넣습니다. 붙여넣은 ID와 멘션 권한은 서버에서 확인하세요. HTML과 JSON에는 ID가 문자열로 저장됩니다. Markdown에는 표시 이름만 남습니다.

{{example:insert-mention}}

{{member:suggestion-items}}

배열에서는 대소문자를 구분하지 않고 `label`에 검색어가 포함된 항목을 찾습니다. 함수는 시작 기호를 뺀 검색어를 받아 표시할 결과를 반환합니다. `signal`을 `fetch`에 넘기면 이전 요청을 취소할 수 있습니다.

{{example:suggestion-items}}

{{member:slash-commands}}

줄 맨 앞에서 `/`를 입력하면 실행 가능한 명령만 표시됩니다. 배열로 항목을 전달하고 각 명령을 제공하는 확장도 등록하세요.

{{example:slash-commands}}

{{member:suggestion-options}}

시작 기호는 공백이 없는 한 글자 이상의 문자열입니다. 첫 공백에서 검색이 끝납니다. 항목을 선택하면 시작 기호와 검색어를 지운 뒤 `onSelect`를 호출합니다.

{{example:custom-trigger}}

{{member:suggestion-list}}

검색 결과가 있을 때만 버튼을 표시합니다. `ariaLabel`의 기본값은 시작 기호입니다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `editor` | `EditorInstance` | `useEditor()` |
| `className?` | `string` | CSS |
| `ariaLabel?` | `string` | `aria-label` |

{{member:use-suggestion}}

목록이 닫히면 `null`을 반환합니다. 직접 만든 목록에 아래 속성을 펼쳐 넣으면 포커스와 키보드 이동이 유지됩니다.

| 반환값 | 타입 | 설명 |
| --- | --- | --- |
| `trigger`, `query` | `string` | `@John` → `@`, `John` |
| `items` | `readonly SuggestionItem[]` | 현재 검색 결과 |
| `activeIndex` | `number` | 강조된 항목의 위치, 0부터 시작 |
| `loading` | `boolean` | 응답 대기 중 |
| `error?` | `unknown` | 검색 중 발생한 오류 |
| `select` | `(index: number) => void` | 해당 항목 선택 |
| `close` | `() => void` | 입력한 내용은 남기고 목록 닫기 |
| `listProps` | `object` | `role="listbox"`, `id`, `aria-busy` |
| `getItemProps` | `(index: number) => object` | `role="option"`, `id`, `tabIndex`, `aria-selected`, `onMouseDown`, `onClick` |

{{example:use-suggestion}}

[자동완성](/yurich/features/suggestion/) · [getSelectionRect()](/yurich/api/selection/#get-selection-rect)
