## Início rápido {#quick-start}

Instale o Yurich em um aplicativo com React 18 ou mais recente e renderize o componente de exemplo.

```sh
npm install yurich
```

{{example:quick-start}}

Selecione um trecho e pressione `Cmd+B` no macOS ou `Ctrl+B` no Windows e Linux. [Adicione um botão de negrito](/yurich/features/bold/).

## Enviar HTML e restaurar rascunhos {#save-and-restore-html}

Ao enviar um formulário, use `getHTML()` para ler o conteúdo do editor. Para retomar um rascunho salvo, carregue o conteúdo no editor com `setHTML()`.

### Enviar HTML por um formulário {#submit-html}

Selecione **{{articleSelection}}**, clique em **{{articleBold}}** e depois em **{{articleSubmit}}**. Em **{{articleOutput}}**, procure `<strong>{{articleSelection}}</strong>` no HTML enviado para `onSave`.

[Execute o exemplo completo do formulário de artigo]({{articleExampleUrl}}) para experimentar formatação, envio de HTML e restauração de rascunhos.

{{example:article}}

### Voltar a editar um rascunho salvo {#restore-a-draft}

Edite o rascunho e clique em **{{draftSave}}**. Confira o **{{draftSavedHTML}}** e faça outra alteração no texto. Clique em **{{draftRestore}}** para voltar à última versão salva. Clique em **{{draftRemove}}** para excluir a cópia salva e continuar editando o texto aberto.

{{example:persistence}}

- Leia o documento com `getHTML()` ao salvar. Este exemplo armazena um rascunho no navegador. Você também pode usar esse fluxo com uma API.
- `initialValue` é lido ao criar o editor. Use `setHTML` quando um rascunho chegar após a montagem ou ao trocar de documento.
- Com `{ history: false }`, restaurar reinicia o histórico. Sem essa opção, a substituição pode ser desfeita.
- Restaurar um HTML idêntico pode chamar `onChange`. Mantenha as ações de carregar e salvar separadas e evite escrever de volta no editor pelo callback.
