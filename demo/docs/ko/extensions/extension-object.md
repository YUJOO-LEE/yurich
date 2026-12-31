# 확장 객체 정의하기 {#extension-object}

속성이나 여러 명령, 다른 활성 상태가 필요하면 `Extension` 객체를 사용합니다. 아래 예제는 숫자 식별자를 `<cite>`에 저장합니다.

**{{copy:citationTitle}}**을 선택하고 **{{copy:citation}}**을 누르세요. HTML에 `<cite data-id="42">{{copy:citationTitle}}</cite>`가 표시됩니다. 같은 버튼을 다시 누르면 작품명은 남고 인용 서식만 사라집니다.

{{example:citation}}

[`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button)의 세 번째 인수로 버튼 상태를 지정합니다. 글자를 선택하면 버튼이 활성화됩니다. 이미 작품명 서식이 적용된 곳에서는 커서만 놓아도 버튼이 눌린 상태로 표시되고 서식을 해제할 수 있습니다.

[확장 검증하기](/yurich/extensions/verify/)
