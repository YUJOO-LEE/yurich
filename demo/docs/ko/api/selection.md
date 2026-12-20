# 선택 영역 {#selection}

대화상자를 열기 전에 선택 영역을 저장하고, 닫은 뒤 같은 위치에서 편집을 이어갈 수 있습니다.

{{member:get-selection}}

커서 위치나 선택 영역을 저장합니다. 반환된 객체를 그대로 `restoreSelection()`에 전달하세요.

| 반환값 | 설명 |
| --- | --- |
| `EditorSelection` | 현재 선택 영역입니다. 커서만 있으면 `collapsed`가 `true`입니다. |
| `null` | 선택 영역이 에디터 밖에 있거나 입력기 조합 중입니다. |

{{example:get-selection}}

{{member:restore-selection}}

포커스와 선택 방향을 복원하면 `true`를 반환합니다. 문서가 바뀌었거나 입력기 조합 중이면 복원하지 않고 `false`를 반환합니다.

| 매개변수 | 타입 | 설명 |
| --- | --- | --- |
| `saved` | `EditorSelection \| null` | 같은 에디터에서 `getSelection()`으로 저장한 원본 객체입니다. `null`이면 복원하지 않습니다. |

{{example:restore-selection}}

{{member:get-selected-text}}

선택한 글을 일반 텍스트로 읽습니다. 여러 문단은 줄바꿈으로 구분하고, 선택한 글이 없으면 빈 문자열을 반환합니다.

{{example:get-selected-text}}

{{member:get-selection-rect}}

뷰포트 기준으로 선택 영역의 위치와 크기를 읽습니다. 범위가 없으면 `null`이고 커서만 있으면 크기가 0일 수 있습니다.

{{example:get-selection-rect}}

{{member:focus}}

마운트된 편집 영역으로 키보드 포커스를 옮깁니다.

{{example:focus}}

[replaceSelection](/yurich/api/content/#replace-selection)
