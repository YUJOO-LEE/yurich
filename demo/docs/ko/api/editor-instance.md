# 에디터 {#editor-instance}

`useEditor()`가 반환한 `editor`로 편집 모드를 바꾸고 문서 전체를 읽거나 교체합니다.

{{member:is-editable}}

편집할 수 있으면 `true`입니다. 툴바에는 [useEditorState](/yurich/api/use-editor/#use-editor-state)로 변경을 구독하세요.

{{example:is-editable}}

{{member:set-editable}}

`false`를 전달하면 입력, 붙여넣기, 명령, 실행 취소와 다시 실행을 막습니다. 선택, 복사, 문서 불러오기는 계속 가능하며 실행 이력도 유지됩니다.

`useEditor`에 `readOnly`도 지정했다면 같은 값으로 다시 렌더링해도 `setEditable()`로 정한 모드가 유지됩니다. `readOnly` 값이 바뀌면 새 값이 적용됩니다.

{{example:set-editable}}

{{member:el}}

편집 영역의 DOM 요소입니다. 처음 마운트하기 전에는 `null`입니다.

{{example:el}}

{{member:extensions}}

현재 등록된 확장 목록입니다. 각 확장의 `name`으로 사용 중인 서식을 확인할 수 있습니다.

{{example:extensions}}

{{member:get-html}}

현재 문서를 HTML로 반환합니다. 기본적으로 schema에서 허용한 태그와 속성만 남깁니다.

{{example:get-html}}

{{member:set-html}}

문서 전체를 교체합니다. 마운트 전에는 처음 표시할 내용을 지정합니다.

| 매개변수 | 타입 | 설명 |
| --- | --- | --- |
| `html` | `string` | 새 문서의 HTML입니다. |
| `options.history?` | `boolean` | 기본값인 `true`는 문서 교체를 실행 취소 한 단계로 기록합니다. `false`를 전달하면 이전 실행 이력을 비웁니다. |

{{example:set-html}}

{{member:get-json}}

문서 트리를 반환합니다. 최상위 블록은 `doc.content`에 순서대로 들어갑니다. 반환된 객체는 읽기 전용으로 다루세요.

{{example:get-json}}

[DocumentJSON, NodeJSON, MarkJSON](/yurich/api/serializers/#document-json)

{{member:get-markdown}}

`yurich/markdown`에서 가져온 `Markdown`을 `useEditor`에 등록하면 현재 문서를 Markdown으로 읽을 수 있습니다.

{{example:get-markdown}}

{{member:set-markdown}}

`Markdown`을 등록한 에디터에서 문서 전체를 교체합니다. 예제의 굵은 서식을 유지하려면 `Bold`도 등록하세요.

| 매개변수 | 타입 | 설명 |
| --- | --- | --- |
| `source` | `string` | 새 문서의 Markdown입니다. |
| `options.history?` | `boolean` | 기본값인 `true`는 문서 교체를 실행 취소 한 단계로 기록합니다. `false`를 전달하면 이전 실행 이력을 비웁니다. |

{{example:set-markdown}}

[HTML 제출과 복원](/yurich/#save-and-restore-html) · [편집과 실행 이력](/yurich/features/history/)

{{member:set-options}}

전달한 옵션만 갱신합니다. 현재 문서를 바꾸려면 `setHTML()`을 사용하세요. `initialValue`와 `historyLimit`은 에디터를 만들 때 설정하세요.

{{example:set-options}}

[EditorOptions](/yurich/api/use-editor/#use-editor-hook)

{{member:mount}}

React에서는 `EditorContent`와 `useEditor`가 처리합니다. 편집 영역을 직접 연결할 때만 호출하세요. 편집 요소를 `host`에 붙입니다.

{{member:unmount}}

편집 요소를 분리합니다. 다시 연결하면 본문과 실행 이력이 유지됩니다.

{{member:destroy}}

대기 중인 알림을 취소하고 업로드 자원을 정리합니다. `useEditor`가 컴포넌트를 정리할 때 호출합니다.
