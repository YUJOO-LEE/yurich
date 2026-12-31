# Formatação {#commands-and-state}

Execute comandos das extensões e confira a formatação da seleção.

{{member:execute}}

Executa o comando pelo nome. Um nome desconhecido gera um erro. O exemplo requer `Bold` e `Heading`.

| Parâmetro | Tipo | Descrição |
| --- | --- | --- |
| `command` | `string` | Nome do comando. |
| `value?` | `unknown` | Valor passado ao comando. |

{{example:execute}}

[`Mention`](/yurich/api/suggestion/#insert-mention) (`yurich/suggestion` v0.6+) · `editor.execute('insertMention', { id: '42', label: '{{copy:person}}' })` → `@{{copy:person}}`

{{member:clear-formatting}}

Remove a formatação em linha e os links da seleção, mantendo o texto e os blocos. Um comando registrado com o mesmo nome tem prioridade.

{{example:clear-formatting}}

{{member:is-active}}

Verifica se o comando ou a extensão está ativo. Use [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) para vincular um botão do React. Para acompanhar apenas o estado ativo, use [`useIsActive`](/yurich/api/use-editor/#use-is-active).

{{example:is-active}}

{{member:toggle-mark}}

Remove a marca se ela cobrir toda a seleção. Caso contrário, aplica a marca. No cursor, altera a próxima digitação.

{{example:toggle-mark}}

{{member:set-mark}}

Valida os atributos e aplica ou atualiza a marca. No cursor, insere `text` com a marca.

{{example:set-mark}}

{{member:remove-mark}}

Remove a marca da seleção ou toda a marca ao redor do cursor.

{{example:remove-mark}}

{{member:is-mark-active}}

Verifica a marca em toda a seleção ou na posição de digitação.

{{example:is-mark-active}}

{{member:set-block}}

Converte os blocos selecionados para a tag registrada. Use `p` para parágrafos.

{{example:set-block}}

{{member:toggle-block}}

Se todos os blocos tiverem a tag, converte-os em parágrafos. Caso contrário, aplica a tag.

{{example:toggle-block}}

{{member:is-block-active}}

Verifica se todos os blocos selecionados têm a tag indicada.

{{example:is-block-active}}

{{member:toggle-list}}

Alterna entre ativar e desativar listas numeradas (`ol`) ou com marcadores (`ul`). Ao selecionar um item junto com seus subitens e mudar o tipo de lista, só o item principal muda. A sublista mantém o tipo e o recuo.

[`TaskList`](/yurich/api/task-list/) · `editor.toggleList('task')` · `editor.isListActive('task')`

{{example:toggle-list}}

{{member:is-list-active}}

Verifica se todos os blocos são itens do tipo de lista indicado. Ao selecionar o item principal e os subitens juntos, vale o tipo do item principal.

{{example:is-list-active}}

{{member:set-block-style}}

Aplica uma propriedade e um valor permitidos por `blockStyles`.

{{example:set-block-style}}

{{member:get-block-style}}

Lê o estilo inline do primeiro bloco selecionado, ou retorna `null` quando ausente.

{{example:get-block-style}}

[Conecte o estado React](/yurich/features/react-state/)

[useToolbarButton](/yurich/api/use-editor/#use-toolbar-button) · [useEditorState](/yurich/api/use-editor/#use-editor-state) · [useIsActive](/yurich/api/use-editor/#use-is-active)
