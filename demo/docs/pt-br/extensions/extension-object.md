# Definir uma extensão {#extension-object}

Use um objeto `Extension` quando precisar de atributos, vários comandos ou um estado ativo próprio. O exemplo grava um identificador numérico em um elemento `<cite>`.

Selecione **{{copy:citationTitle}}** e clique em **{{copy:citation}}**. O HTML de saída exibe `<cite data-id="42">{{copy:citationTitle}}</cite>`. Clique novamente para remover a formatação e manter o título.

{{example:citation}}

O terceiro argumento de [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) define o estado do botão. Selecionar texto habilita o botão. Com o cursor em um título já formatado, o botão aparece pressionado e permite remover a formatação.

[Verificar uma extensão](/yurich/extensions/verify/)
