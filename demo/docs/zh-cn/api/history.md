# 历史记录 {#history}

用 `editor.history` (`EditorHistory`) 同时恢复内容和选区。只读模式下不能撤销或重做。

{{member:undo}}

撤销上一次编辑。间隔短于 300 毫秒的连续输入合并为一步。

{{example:undo}}

{{member:redo}}

重做刚撤销的编辑。新编辑会清空重做记录。

{{example:redo}}

{{member:can-undo}}

可撤销时返回 `true`。React 中可用 `useCanUndo` 订阅。

{{example:can-undo}}

{{member:can-redo}}

可重做时返回 `true`。React 中可用 `useCanRedo` 订阅。

{{example:can-redo}}

[编辑和历史记录](/yurich/features/history/)
