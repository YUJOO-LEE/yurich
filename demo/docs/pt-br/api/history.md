# Histórico {#history}

`editor.history` (`EditorHistory`) restaura conteúdo e seleção juntos. O modo somente leitura bloqueia desfazer e refazer.

{{member:undo}}

Desfaz a última edição. Entradas separadas por menos de 300 ms formam uma etapa.

{{example:undo}}

{{member:redo}}

Refaz a última edição desfeita. Uma nova edição limpa a pilha de refazer.

{{example:redo}}

{{member:can-undo}}

Retorna `true` quando é possível desfazer. No React, use `useCanUndo`.

{{example:can-undo}}

{{member:can-redo}}

Retorna `true` quando é possível refazer. No React, use `useCanRedo`.

{{example:can-redo}}

[Edição e histórico](/yurich/features/history/)
