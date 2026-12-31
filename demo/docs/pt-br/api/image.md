# Imagens {#image}

`yurich/image` · [Guia](/yurich/features/image/) · Com apenas `Image`, os arquivos selecionados, colados ou arrastados ficam no dispositivo. As prévias locais ficam fora do HTML e do JSON.

{{member:image-configure}}

Registre `Image` para prévias locais ou `image` abaixo para uploads. Use em `src` uma URL HTTP(S) absoluta sem credenciais.

| Opção | Tipo | Descrição |
| --- | --- | --- |
| `resize?` | `boolean` | `true` · Use `Image.configure({ resize: false })` para ocultar as alças. Ainda é possível alterar o tamanho com `updateImage`. |
| `allowSource?` | `(url: URL) => boolean` | Limite as origens com `allowSource`. |
| `upload?` | `(files: File[], signal: AbortSignal) => Promise<(string \| ImageAttributes)[]>` | Retorne um array na ordem dos arquivos, com uma URL ou objeto por arquivo, mesmo para uma única imagem. |
| `autoUpload?` | `boolean` | Com `upload`, o padrão é `true`. Use `false` para aguardar o envio do formulário. |
| `onError?` | `(error: unknown, file: File) => void` | Informa falhas por arquivo. |

{{example:image-configure}}

{{member:image-commands}}

| Comando | Valor | Descrição |
| --- | --- | --- |
| `pickImage` | — | Escolher arquivos |
| `uploadImage` | `File \| File[] \| FileList` | Adicionar arquivos locais |
| `insertImage` | `ImageAttributes` | Inserir por URL |
| `updateImage` | `ImageUpdate` | Editar a imagem selecionada |
| `removeImage` | — | Excluir a imagem selecionada |

Com [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button), os botões `updateImage` e `removeImage` só ficam disponíveis quando uma imagem está selecionada.

Use números inteiros positivos em pixels. `updateImage` mantém campos omitidos e `null` restaura o tamanho automático. `removeImage` remove a imagem só do documento.

{{example:image-commands}}

{{member:upload-pending}}

Com `autoUpload: false`, chame `Image.uploadPending(editor)` ao salvar. `upload(files, signal)` recebe todos os arquivos restantes de uma vez. Fotos removidas e imagens com URL são ignoradas. Aguarda também os envios em andamento. Se falhar, mantenha o rascunho e tente novamente antes de salvar.

{{example:upload-pending}}

Passe `signal` para `fetch`. Remover a última cópia de uma foto cancela a requisição inteira. Você pode reenviar as outras fotos da mesma requisição.

[Image](/yurich/features/image/) · [getHTML()](/yurich/api/editor-instance/#get-html)
