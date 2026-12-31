# 서식 {#commands-and-state}

등록한 확장의 명령을 호출하거나 선택 영역에 적용된 서식을 확인합니다.

{{member:execute}}

이름으로 명령을 실행합니다. 알 수 없는 명령 이름을 전달하면 오류가 발생합니다. 예제에는 `Bold`와 `Heading`이 필요합니다.

| 매개변수 | 타입 | 설명 |
| --- | --- | --- |
| `command` | `string` | 실행할 명령의 이름입니다. |
| `value?` | `unknown` | 명령에 전달할 값입니다. |

{{example:execute}}

[`Mention`](/yurich/api/suggestion/#insert-mention) (`yurich/suggestion` v0.6+) · `editor.execute('insertMention', { id: '42', label: '{{copy:person}}' })` → `@{{copy:person}}`

{{member:clear-formatting}}

선택한 글자와 블록 구조를 유지하고 링크 등 인라인 서식을 지웁니다. 앱에서 같은 이름으로 등록한 명령이 우선합니다.

{{example:clear-formatting}}

{{member:is-active}}

선택 영역에서 명령이나 확장이 활성 상태인지 확인합니다. React 버튼을 연결하려면 [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button)을, 활성 상태만 구독하려면 [`useIsActive`](/yurich/api/use-editor/#use-is-active)를 사용하세요.

{{example:is-active}}

{{member:toggle-mark}}

선택 전체가 같은 서식이면 해제하고, 그 외에는 적용합니다. 커서만 있으면 다음에 입력할 글의 서식을 바꿉니다.

{{example:toggle-mark}}

{{member:set-mark}}

속성을 검증한 뒤 서식을 적용하거나 갱신합니다. 커서만 있으면 `text`를 삽입하면서 서식을 적용합니다.

{{example:set-mark}}

{{member:remove-mark}}

선택한 부분에서 서식을 제거합니다. 커서만 있으면 커서를 감싼 서식 전체를 제거합니다.

{{example:remove-mark}}

{{member:is-mark-active}}

선택한 글 전체 또는 현재 입력 위치에 해당 서식이 적용됐는지 확인합니다.

{{example:is-mark-active}}

{{member:set-block}}

선택한 블록을 등록된 태그로 바꿉니다. `p`는 기본 문단입니다.

{{example:set-block}}

{{member:toggle-block}}

선택한 블록 전체가 해당 형식이면 문단으로 되돌리고, 그 외에는 지정한 형식으로 바꿉니다.

{{example:toggle-block}}

{{member:is-block-active}}

선택한 블록 모두가 지정한 형식인지 확인합니다.

{{example:is-block-active}}

{{member:toggle-list}}

`ol`은 번호 목록, `ul`은 글머리 목록을 켜거나 끕니다. 상위 항목과 그 아래 항목을 함께 선택해 목록 종류를 바꾸면 상위 항목만 바뀝니다. 하위 목록은 종류와 들여쓰기를 유지합니다.

[`TaskList`](/yurich/api/task-list/) · `editor.toggleList('task')` · `editor.isListActive('task')`

{{example:toggle-list}}

{{member:is-list-active}}

선택한 블록이 모두 지정한 목록의 항목인지 확인합니다. 상위 항목과 하위 항목을 함께 선택하면 상위 항목의 목록 종류로 판단합니다.

{{example:is-list-active}}

{{member:set-block-style}}

선택한 블록에 `blockStyles`에서 허용한 속성과 값을 적용합니다.

{{example:set-block-style}}

{{member:get-block-style}}

첫 번째 선택 블록의 인라인 스타일 값을 읽습니다. 값이 없으면 `null`입니다.

{{example:get-block-style}}

[React 상태 연결하기](/yurich/features/react-state/)

[useToolbarButton](/yurich/api/use-editor/#use-toolbar-button) · [useEditorState](/yurich/api/use-editor/#use-editor-state) · [useIsActive](/yurich/api/use-editor/#use-is-active)
