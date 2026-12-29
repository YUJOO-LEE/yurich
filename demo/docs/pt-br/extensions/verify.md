# Verificar uma extensão {#verify}

Confira o comando, o HTML após salvar e recarregar, o JSON e a opção de desfazer antes de usar uma extensão no app.

## Etapas de verificação {#checks}

1. No [exemplo de formatação em linha](/yurich/extensions/mark/), selecione **Yurich** e clique em **{{copy:highlight}}**. Confira se o HTML contém `<mark>Yurich</mark>`.
2. Salve com `getHTML()` e carregue com a mesma lista de extensões. Confira se os elementos e atributos aparecem.
3. Verifique a saída JSON e confirme que desfazer recupera o conteúdo anterior.
