# 확장 객체 정의하기 {#extension-object}

속성이나 여러 명령, 다른 활성 상태가 필요하면 `Extension` 객체를 사용합니다. 아래 예제는 숫자 식별자를 `<cite>`에 저장합니다.

**@Ada**를 선택하고 **{{copy:mention}}**을 누르세요. 오른쪽 HTML에 `<cite data-id="42">@Ada</cite>`가 표시됩니다.

{{example:mention}}

`Mention`을 확장 목록에 추가하고, 텍스트를 선택한 뒤 `editor.execute('setMention', '42')`를 호출합니다. `editor.getHTML()`로 결과를 확인하고 `useIsActive(editor, 'mention')`으로 툴바 상태를 연결하세요.

[확장 검증하기](/yurich/extensions/verify/)
