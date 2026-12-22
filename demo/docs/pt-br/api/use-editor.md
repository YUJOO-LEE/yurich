# Hooks do React {#use-editor}

Importe os hooks de `yurich` e chame-os no nível superior do componente.

{{member:use-editor-hook}}

Retorna a mesma instância enquanto o componente estiver montado.

| Opção | Tipo | Descrição |
| --- | --- | --- |
| `extensions` | `Extension[]` | Lista obrigatória de extensões. |
| `initialValue?` | `string` | HTML lido apenas no início. |
| [`readOnly?`](/yurich/api/editor-instance/#set-editable) | `boolean` | Desativa a edição e aceita alterações. (Padrão `false`) |
| `inputRules?` | `boolean` | Ativa a formatação automática ao digitar. Com `inputRules: false`, os comandos continuam disponíveis. (Padrão `true`) |
| `autoLink?` | `boolean` | Com `Link`, pressione Espaço ou Enter após uma URL ou cole a URL para criar um link. Cole uma URL sobre a seleção para vincular o texto selecionado. (`true`) |
| [`maxLength?`](/yurich/api/content/#get-character-count) | `number` | Limite de caracteres. Por padrão, não há limite. Ao colar, só é inserido o trecho que cabe. |
| [`onChange?`](/yurich/api/events/#on-change) | `(html: string) => void` | Recebe o HTML atualizado. |
| [`onChangeJSON?`](/yurich/api/events/#on-change-json) | `(json: DocumentJSON) => void` | Recebe a árvore do documento atualizada. |
| `sanitize?` | `boolean` | Filtra o HTML de saída. (Padrão `true`) |
| `historyLimit?` | `number` | Número máximo de etapas para desfazer. (Padrão `100`) |
| [`markdown?`](/yurich/api/editor-instance/#get-markdown) | `typeof Markdown` | Ativa a importação e exportação de Markdown. |

{{example:use-editor-hook}}

{{member:use-editor-context}}

Retorna o editor do `EditorProvider` mais próximo. Fora dele, gera um erro.

{{example:use-editor-context}}

{{member:use-editor-state}}

Renderiza novamente quando o valor escolhido muda. Retornar um objeto novo sempre causa renderizações extras.

{{example:use-editor-state}}

{{member:use-is-active}}

Acompanha o estado de um comando ou formato para os botões da barra.

{{example:use-is-active}}

{{member:use-can-undo}}

Acompanha a disponibilidade de desfazer.

{{example:use-can-undo}}

{{member:use-can-redo}}

Acompanha a disponibilidade de refazer.

{{example:use-can-redo}}

[Conecte o estado React](/yurich/features/react-state/)
