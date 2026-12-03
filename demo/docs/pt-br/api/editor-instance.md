# Leia, substitua e desfaça {#editor-instance}

{{example:api-document}}

`getHTML()` devolve HTML e `getJSON()` devolve a árvore do documento. `setHTML` substitui o documento e adiciona uma etapa ao histórico por padrão. `{ history: false }` limpa o histórico. Antes da primeira montagem, a chamada define o conteúdo inicial.

`history` desfaz e refaz alterações. `subscribe` observa conteúdo, seleção e histórico e devolve uma função para cancelar a inscrição. `el` é `null` antes da primeira montagem.

[Envie ou restaure HTML](/yurich/#save-and-restore-html) · [Edição e histórico](/yurich/features/history/)
