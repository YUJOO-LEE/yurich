# 읽기, 교체하기, 실행 취소하기 {#editor-instance}

{{example:api-document}}

`getHTML()`로 HTML을, `getJSON()`으로 `DocumentJSON` 트리를 읽습니다. `setHTML`은 문서 전체를 교체하며 기본적으로 실행 취소 한 단계가 됩니다. 다른 문서를 열 때는 `{ history: false }`로 이전 실행 이력을 비웁니다. 처음 마운트하기 전 호출하면 입력창을 열 때 보여 줄 내용이 바뀝니다.

`history`에서 실행 취소와 다시 실행을 처리합니다. `subscribe`는 내용, 선택 영역, 실행 이력의 변경을 구독하고 해제 함수를 반환합니다. `el`은 편집 가능한 HTML 요소로 처음 마운트하기 전에는 `null`입니다.

[HTML 제출과 복원](/yurich/#save-and-restore-html) · [편집과 실행 이력](/yurich/features/history/)
