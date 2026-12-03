# 편집 가능한 입력창 표시하기 {#react-components}

`EditorProvider` 안에 `EditorContent`를 두세요. 하위 컴포넌트는 `useEditorContext()`로 같은 에디터에 접근합니다. `className`은 입력창 CSS 클래스, `ariaLabel`은 스크린 리더에 읽어 줄 이름, `ariaDescribedBy`는 도움말 요소의 ID입니다. 같은 인스턴스로 입력창을 다시 마운트하면 내용과 실행 이력이 유지됩니다. 에디터의 끌어 놓기는 비활성화돼 있습니다.

{{example:api-components}}

[빠른 시작](/yurich/#quick-start)
