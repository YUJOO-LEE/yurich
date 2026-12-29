# Editor {#editor-instance}

Use a instância de `useEditor()` para alterar o modo de edição, ler ou substituir o documento.

{{member:is-editable}}

Retorna `true` quando a edição está ativa. Para atualizar a barra, use [useEditorState](/yurich/api/use-editor/#use-editor-state).

{{example:is-editable}}

{{member:set-editable}}

Passe `false` para impedir digitação, colagem, comandos, desfazer e refazer. Ainda é possível selecionar, copiar e carregar documentos. O histórico fica preservado.

Se também passar `readOnly` para `useEditor`, o modo definido por `setEditable()` será mantido nas renderizações seguintes até que o valor de `readOnly` mude.

{{example:set-editable}}

{{member:el}}

Elemento DOM do campo, ou `null` antes da primeira montagem.

{{example:el}}

{{member:extensions}}

Lista de extensões registradas. Consulte `name` para identificar cada extensão.

{{example:extensions}}

{{member:get-html}}

Retorna o HTML do documento. Por padrão, o esquema filtra tags e atributos.

{{example:get-html}}

{{member:set-html}}

Substitui o documento inteiro. Antes da primeira montagem, define o conteúdo inicial.

| Parâmetro | Tipo | Descrição |
| --- | --- | --- |
| `html` | `string` | HTML do novo documento. |
| `options.history?` | `boolean` | O padrão `true` registra uma etapa para desfazer. Use `false` para limpar o histórico. |

{{example:set-html}}

{{member:get-json}}

Retorna a árvore do documento. Os blocos de primeiro nível ficam em `doc.content`. Trate o resultado como imutável.

{{example:get-json}}

[DocumentJSON, NodeJSON, MarkJSON](/yurich/api/serializers/#document-json)

{{member:get-markdown}}

Registre `Markdown` de `yurich/markdown` em `useEditor` para exportar Markdown.

{{example:get-markdown}}

{{member:set-markdown}}

Substitui o documento quando `Markdown` está ativo. Registre também `Bold` para manter o negrito do exemplo.

| Parâmetro | Tipo | Descrição |
| --- | --- | --- |
| `source` | `string` | Markdown do novo documento. |
| `options.history?` | `boolean` | O padrão `true` registra uma etapa para desfazer. Use `false` para limpar o histórico. |

{{example:set-markdown}}

[Envie ou restaure HTML](/yurich/#save-and-restore-html) · [Edição e histórico](/yurich/features/history/)

{{member:set-options}}

Atualiza as opções fornecidas. Para substituir o documento, use `setHTML()`. Defina `initialValue` e `historyLimit` ao criar o editor.

{{example:set-options}}

[EditorOptions](/yurich/api/use-editor/#use-editor-hook)

{{member:mount}}

No React, `EditorContent` e `useEditor` fazem essas chamadas. Use-as diretamente apenas com um contêiner próprio. Anexa o campo a `host`.

{{member:unmount}}

Separa o campo e mantém o conteúdo e o histórico para a próxima montagem.

{{member:destroy}}

Cancela notificações pendentes e libera recursos de upload. `useEditor` chama o método na limpeza.
