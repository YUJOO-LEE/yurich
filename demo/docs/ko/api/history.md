# 실행 이력 {#history}

`editor.history` (`EditorHistory`)로 편집 내용과 선택 영역을 함께 복원합니다. 읽기 전용에서는 실행 취소와 다시 실행을 사용할 수 없습니다.

{{member:undo}}

마지막 편집을 취소합니다. 300ms 미만의 간격으로 이어진 타이핑은 한 단계로 묶입니다.

{{example:undo}}

{{member:redo}}

마지막으로 취소한 편집을 다시 적용합니다. 새로 편집하면 다시 실행할 수 있는 이력이 사라집니다.

{{example:redo}}

{{member:can-undo}}

지금 실행을 취소할 수 있으면 `true`입니다. React에서는 `useCanUndo`로 버튼 상태를 구독하세요.

{{example:can-undo}}

{{member:can-redo}}

취소한 편집을 다시 적용할 수 있으면 `true`입니다. React에서는 `useCanRedo`로 변경을 구독하세요.

{{example:can-redo}}

[편집과 실행 이력](/yurich/features/history/)
