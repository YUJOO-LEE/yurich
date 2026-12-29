# Definir uma extensão {#extension-object}

Use um objeto `Extension` quando precisar de atributos, vários comandos ou um estado ativo próprio. O exemplo grava um identificador numérico em um elemento `<cite>`.

Selecione **{{copy:citationTitle}}** e clique em **{{copy:citation}}**. O HTML de saída exibe `<cite data-id="42">{{copy:citationTitle}}</cite>`. Clique novamente para remover a formatação e manter o título.

{{example:citation}}

Inclua `Citation` na lista de extensões. Selecione o texto, chame `editor.execute('setCitation', '42')` e confira com `editor.getHTML()`. Use `useIsActive(editor, 'citation')` para vincular o estado à barra de ferramentas.

[Verificar uma extensão](/yurich/extensions/verify/)
