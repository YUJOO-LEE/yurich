# Seleção {#selection}

Salve a seleção antes de abrir um diálogo e continue no mesmo ponto ao fechá-lo.

{{member:get-selection}}

Guarda o cursor ou a seleção. Passe o objeto original para `restoreSelection()`.

| Retorno | Descrição |
| --- | --- |
| `EditorSelection` | Seleção atual. Para um cursor, `collapsed` vale `true`. |
| `null` | Seleção externa ou composição em andamento. |

{{example:get-selection}}

{{member:restore-selection}}

Restaura o foco e a direção da seleção. Retorna `true` em caso de sucesso e `false` após uma edição ou durante a composição.

| Parâmetro | Tipo | Descrição |
| --- | --- | --- |
| `saved` | `EditorSelection \| null` | Objeto original de `getSelection()` deste editor. Com `null`, a seleção não é restaurada. |

{{example:restore-selection}}

{{member:get-selected-text}}

Retorna o texto selecionado com quebras entre parágrafos, ou uma string vazia sem seleção.

{{example:get-selected-text}}

{{member:get-selection-rect}}

Retorna a posição e as dimensões relativas à área visível, ou `null` sem intervalo. O cursor pode ter um retângulo vazio.

{{example:get-selection-rect}}

{{member:focus}}

Move o foco para o campo montado.

{{example:focus}}

[replaceSelection](/yurich/api/content/#replace-selection)
