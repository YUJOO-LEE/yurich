# 확장 객체 정의하기 {#extension-object}

속성이나 여러 명령, 다른 활성 상태가 필요하면 `Extension` 객체를 사용합니다. 아래 예제는 숫자 식별자를 `<cite>`에 저장합니다.

**{{copy:citationTitle}}**을 선택하고 **{{copy:citation}}**을 누르세요. HTML에 `<cite data-id="42">{{copy:citationTitle}}</cite>`가 표시됩니다. 같은 버튼을 다시 누르면 작품명은 남고 인용 서식만 사라집니다.

{{example:citation}}

`Citation`을 확장 목록에 추가하고, 텍스트를 선택한 뒤 `editor.execute('setCitation', '42')`를 호출합니다. `editor.getHTML()`로 결과를 확인하고 `useIsActive(editor, 'citation')`으로 툴바 상태를 연결하세요.

[확장 검증하기](/yurich/extensions/verify/)
