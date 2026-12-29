# 확장 검증하기 {#verify}

새 확장을 앱에 붙이기 전에 명령, HTML 저장·복원, JSON 출력과 실행 취소를 확인합니다.

## 검증 순서 {#checks}

1. [인라인 서식 예제](/yurich/extensions/mark/)에서 **Yurich**를 선택하고 **{{copy:highlight}}**를 누르세요. HTML에 `<mark>Yurich</mark>`가 생기는지 확인하세요.
2. `editor.history.undo()`로 원래 텍스트로 돌아가는지 확인한 뒤 `editor.history.redo()`로 강조를 다시 적용합니다.
3. `getHTML()`로 저장한 내용을 같은 확장 목록을 사용하는 에디터에 `setHTML()`로 불러옵니다. `<mark>`가 남고 `getJSON()`에도 `highlight`가 기록되는지 확인합니다. 속성을 등록한 확장이라면 그 값도 함께 비교합니다.
