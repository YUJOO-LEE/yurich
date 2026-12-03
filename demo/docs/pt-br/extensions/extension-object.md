# Definir uma extensão {#extension-object}

Use um objeto `Extension` quando precisar de atributos, vários comandos ou um estado ativo próprio. O exemplo grava um identificador numérico em um elemento `<cite>`.

Selecione **@Ada** e clique em **{{copy:mention}}**. O HTML de saída exibe `<cite data-id="42">@Ada</cite>`.

{{example:mention}}

Inclua `Mention` na lista de extensões. Selecione o texto, chame `editor.execute('setMention', '42')` e confira com `editor.getHTML()`. Use `useIsActive(editor, 'mention')` para vincular o estado à barra de ferramentas.

[Verificar uma extensão](/yurich/extensions/verify/)
