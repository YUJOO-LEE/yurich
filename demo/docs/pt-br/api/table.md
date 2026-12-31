# Tabela {#table}

`yurich/table` (v0.7+) · [Guia](/yurich/features/table/)

`import { Table } from 'yurich/table';`

{{member:insert-table}}

O padrão é uma tabela com duas linhas e duas colunas. Informe números inteiros positivos para mudar o tamanho.

Antes de chamar `insertTable` diretamente, coloque o cursor no editor, fora de uma tabela. Com `useToolbarButton(editor, 'insertTable')`, o primeiro clique no botão já coloca o foco no editor.

{{example:grid}}

{{member:merge-cells}}

Mescla uma seleção retangular ou uma área com o tamanho indicado a partir da célula atual.
O conteúdo segue a ordem das linhas a partir do canto superior esquerdo. Cada célula preenchida começa em uma nova linha e mantém a formatação e as imagens. Células vazias não adicionam linhas em branco.

Sem tamanho explícito, selecione pelo menos duas células. Use `isActive('mergeCells')` para verificar se pode mesclar a seleção e `isActive('splitCell')` para verificar se pode dividir a célula atual.

Na barra de ferramentas, [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) verifica se a seleção permite usar `mergeCells` e `splitCell`.

| Ação | Resultado |
| --- | --- |
| `addRowBefore` / `addRowAfter` | Insere uma linha acima ou abaixo da célula atual. |
| `addColumnBefore` / `addColumnAfter` | Insere uma coluna à esquerda ou à direita. |
| `deleteRow` / `deleteColumn` / `deleteTable` | Exclui a linha, a coluna ou a tabela. |
| `splitCell` | Divide a célula. O conteúdo fica no canto superior esquerdo. |
| `Tab` / `Shift+Tab` | Tab avança uma célula e Shift+Tab volta. Na última célula, Tab cria uma linha. |

| Formato | Resultado |
| --- | --- |
| HTML | `rowspan` / `colspan` |
| `<caption>` | `getJSON().content[0]` → `table` → `tableCaption` |
| JSON | `getJSON().content[0]` → `table` → `tableHead` / `tableBody` / `tableFoot` → `tableRow` → `tableHeader` / `tableCell` (`attrs.rowSpan`, `attrs.colSpan`) |
| Markdown | Salve o HTML para manter as mesclagens. O Markdown usa a primeira linha como cabeçalho e perde as mesclagens. |
