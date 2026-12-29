# 編集履歴 {#history}

`editor.history` (`EditorHistory`) で本文と選択範囲を一緒に復元します。読み取り専用時は取り消しもやり直しもできません。

{{member:undo}}

直前の編集を取り消します。間隔が 300ms 未満の入力は 1 回にまとめます。

{{example:undo}}

{{member:redo}}

取り消した編集を再適用します。新しく編集するとやり直し履歴が消えます。

{{example:redo}}

{{member:can-undo}}

取り消せる場合は `true` です。React では `useCanUndo` を使います。

{{example:can-undo}}

{{member:can-redo}}

やり直せる場合は `true` です。React では `useCanRedo` を使います。

{{example:can-redo}}

[編集と履歴](/yurich/features/history/)
