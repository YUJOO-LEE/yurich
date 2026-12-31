# 이벤트 {#events}

본문이 바뀔 때 HTML이나 JSON을 받거나, 선택 영역과 실행 이력의 변경까지 구독할 수 있습니다.

{{member:on-change}}

`useEditor`에 전달하면 변경한 HTML을 애니메이션 프레임당 최대 한 번 받습니다. `history: false`로 불러오면 HTML이 같아도 호출될 수 있습니다.

{{example:on-change}}

{{member:on-change-json}}

변경한 문서를 프레임당 최대 한 번 JSON으로 받습니다. 최상위 블록은 `doc.content`에 있습니다.

{{example:on-change-json}}

{{member:subscribe}}

본문, 선택 영역, 편집 모드, 실행 이력 또는 확장이 바뀔 때 호출할 함수를 등록합니다. 반환된 함수를 호출하면 구독을 해제합니다.

{{example:subscribe}}

{{member:revision}}

본문, 선택 영역, 편집 모드, 실행 이력 또는 스키마가 바뀌면 증가합니다. 명령만 교체하면 이 값이 그대로여도 구독자에게 알립니다. 명령의 활성 상태는 `useIsActive`로 구독하세요.

{{example:revision}}
