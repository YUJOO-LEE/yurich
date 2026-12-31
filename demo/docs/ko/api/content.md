# 본문 편집 {#content}

커서 위치에 내용을 넣거나 선택한 부분만 바꿉니다. 읽기 전용이거나 입력기 조합 중일 때는 편집이 적용되지 않습니다.

{{member:insert-text}}

일반 텍스트를 삽입하거나 선택한 부분을 교체합니다. 줄바꿈을 유지하고 HTML 태그는 글자로 삽입합니다.

{{example:insert-text}}

{{member:insert-html}}

붙여넣기와 같은 schema 규칙으로 HTML을 정리해 삽입합니다. 예제에서 굵게 표시하려면 `Bold`를 등록하세요.

{{example:insert-html}}

{{member:replace-selection}}

선택한 범위만 일반 텍스트로 교체합니다. 빈 문자열을 전달하면 선택한 부분을 지웁니다. 커서만 있으면 아무것도 바뀌지 않습니다.

| 매개변수 | 타입 | 설명 |
| --- | --- | --- |
| `text` | `string` | 선택한 부분을 대체할 일반 텍스트입니다. |

{{example:replace-selection}}

{{member:get-text}}

서식을 제외한 본문을 읽습니다. 블록 사이와 `<br>`은 줄바꿈으로 표시합니다.

{{example:get-text}}

{{member:get-character-count}}

`getCharacterCount()`와 `maxLength`는 같은 기준으로 셉니다. `👍🏽`, `👨‍👩‍👧‍👦`, 줄바꿈은 각각 1자입니다.

{{example:get-character-count}}

{{member:get-word-count}}

`Intl.Segmenter`로 나눈 구간 중 문자나 숫자가 포함된 단어를 셉니다.

{{example:get-word-count}}

{{member:is-empty}}

글자, 이미지, 표, 체크리스트가 모두 없으면 `true`입니다. 빈 줄은 비어 있는 것으로 보고 공백 문자는 글자로 셉니다.

{{example:is-empty}}

{{member:clear-content}}

본문을 비웁니다. 한 번의 실행 취소로 지우기 전 내용을 복원할 수 있습니다.

{{example:clear-content}}

{{member:change}}

콜백 안에서 DOM을 수정합니다. 수정이 끝나면 문서 구조를 정리하고 변경을 실행 이력에 기록합니다.

{{example:change}}

[getHTML](/yurich/api/editor-instance/#get-html) · [setHTML](/yurich/api/editor-instance/#set-html) · [getJSON](/yurich/api/editor-instance/#get-json)
