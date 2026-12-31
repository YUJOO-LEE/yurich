# Conteúdo {#content}

Insira conteúdo no cursor ou substitua a seleção. A edição fica bloqueada durante a composição e no modo somente leitura.

{{member:insert-text}}

Insere texto simples e mantém as quebras de linha. Tags HTML ficam como texto.

{{example:insert-text}}

{{member:insert-html}}

Filtra o HTML com as regras de colagem. Ative `Bold` para o exemplo.

{{example:insert-html}}

{{member:replace-selection}}

Substitui apenas uma seleção. Uma string vazia apaga o trecho. Sem seleção, nada muda.

| Parâmetro | Tipo | Descrição |
| --- | --- | --- |
| `text` | `string` | Texto simples de substituição. |

{{example:replace-selection}}

{{member:get-text}}

Retorna texto simples com quebras entre blocos e em `<br>`.

{{example:get-text}}

{{member:get-character-count}}

`getCharacterCount()` e `maxLength` usam a mesma contagem. `👍🏽`, `👨‍👩‍👧‍👦` e uma quebra de linha contam como um caractere cada.

{{example:get-character-count}}

{{member:get-word-count}}

Conta os segmentos de palavras de `Intl.Segmenter` que contêm letras ou números.

{{example:get-word-count}}

{{member:is-empty}}

Retorna `true` quando não há texto, imagens, tabelas ou tarefas. Linhas vazias não contam, mas espaços contam.

{{example:is-empty}}

{{member:clear-content}}

Limpa o documento. Desfaça uma vez para recuperar o conteúdo.

{{example:clear-content}}

{{member:change}}

Executa uma edição no DOM, normaliza o documento e registra a mudança no histórico.

{{example:change}}

[getHTML](/yurich/api/editor-instance/#get-html) · [setHTML](/yurich/api/editor-instance/#set-html) · [getJSON](/yurich/api/editor-instance/#get-json)
