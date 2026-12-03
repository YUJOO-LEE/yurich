# 서식 명령 실행하고 버튼 상태 읽기 {#commands-and-state}

{{example:api-commands}}

`execute`는 이름으로 명령을 실행하고, `isActive`는 선택 영역에 적용된 서식을 확인합니다. 인스턴스 참조는 그대로이므로 툴바에는 React 훅으로 필요한 값만 구독하세요. 불리언이나 문자열처럼 값이 하나라면 `useEditorState`에서 그대로 반환합니다. 매번 새 객체를 반환하면 불필요하게 다시 렌더링됩니다.

[React 상태 연결하기](/yurich/features/react-state/)
