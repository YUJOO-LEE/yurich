# Recursos {#features}

Parágrafos e quebras de linha funcionam por padrão. Registre extensões para adicionar formatos como negrito, listas e links. As mesmas regras valem ao carregar, colar ou exportar conteúdo.

## Formatação em linha {#inline-formatting}

| Extensão | Comando | Atalho |
| --- | --- | --- |
| [`Bold`](/yurich/features/bold/) | `toggleBold` | `Mod+B` |
| [`Italic`](/yurich/features/italic/) | `toggleItalic` | `Mod+I` |
| [`Underline`](/yurich/features/underline/) | `toggleUnderline` | `Mod+U` |
| [`Strikethrough`](/yurich/features/strikethrough/) | `toggleStrikethrough` | `Mod+Shift+S` |
| [`Code`](/yurich/features/code/) | `toggleCode` | |
| [`Link`](/yurich/features/link/) | `setLink`, `removeLink` | |
| [`Image`](/yurich/features/image/) | `pickImage`, `insertImage`, `uploadImage`, `updateImage`, `removeImage` | |

`Mod` é Command no macOS e Control no Windows e Linux. Os formatos em linha se aplicam ao texto selecionado ou ao texto digitado após ativar o formato na posição do cursor. Quando somente parte dela está formatada, o comando aplica a formatação à seleção inteira.

Passe `{ href: 'https://example.com' }` a `editor.execute('setLink', value)`. Com texto selecionado, o link é aplicado ao trecho. Com apenas o cursor, a URL é inserida como texto do link. `removeLink` remove o link da seleção ou da posição do cursor. Prefixos aceitos: `http://`, `https://` e `mailto:`.

## Blocos e listas {#blocks-and-lists}

| Extensão | Comando | Saída |
| --- | --- | --- |
| [`Heading`](/yurich/features/heading/) | `setHeading` com um número de 1 a 6, `removeHeading` | Título ou parágrafo |
| [`OrderedList`](/yurich/features/ordered-list/) | `toggleOrderedList` | Lista numerada |
| [`UnorderedList`](/yurich/features/unordered-list/) | `toggleUnorderedList` | Lista com marcadores |
| [`Blockquote`](/yurich/features/blockquote/) | `toggleBlockquote` | Citação |
| [`TaskList`](/yurich/features/task-list/) | `toggleTaskList`, `toggleTaskChecked` | Lista de tarefas |
| [`Table`](/yurich/features/table/) | `insertTable`, `mergeCells`, `splitCell` | Tabela |
| [`CodeHighlight`](/yurich/features/code-highlight/) | `toggleCodeBlock`, `setCodeLanguage` | Realce de sintaxe |
| [`CodeBlock`](/yurich/features/code-block/) | `toggleCodeBlock` | Bloco pré-formatado |

Os comandos de bloco afetam os blocos selecionados. Os de lista afetam os itens selecionados e dividem a lista se necessário. Aplicar um título, uma citação ou um bloco de código a um item que só contém texto o retira da lista. Se o item contiver um parágrafo, uma sublista ou uma tabela, ele permanece na lista e só os blocos de texto selecionados mudam.

## Alinhamento de texto {#text-alignment}

Ative [`TextAlign`](/yurich/features/text-align/) e execute `alignLeft`, `alignCenter`, `alignRight` ou `alignJustify`. O alinhamento é salvo como `text-align` no HTML e `attrs.textAlign` no JSON.

## Edição e histórico {#editing-and-history}

[Desfazer e refazer](/yurich/features/history/), [Colagem e esquema](/yurich/features/clipboard/), [Composição por IME](/yurich/features/ime/), [Autocompletar](/yurich/features/suggestion/)

- O editor usa a entrada de texto do navegador e pausa a normalização durante a composição por IME.
- O HTML colado passa pelo esquema ativo. Texto simples continua sendo texto. Registre `Image` para colar ou arrastar arquivos de imagem para o editor.
- Use `editor.history.undo()` e `editor.history.redo()`, ou `Mod+Z`, `Mod+Shift+Z` e `Mod+Y`. Desfazer e refazer recuperam tanto o conteúdo quanto a seleção.
- Use `useCanUndo(editor)` e `useCanRedo(editor)` para atualizar o estado dos botões.

## HTML e JSON {#html-and-json}

[Exportação HTML e JSON](/yurich/features/html-and-json/)

- Leia HTML com `editor.getHTML()` ou `onChange`. Carregue com `initialValue` ou `editor.setHTML(html)`.
- Use `editor.getJSON()` e `onChangeJSON` para obter a saída estruturada. Trate o JSON retornado como imutável. O formato de entrada da API pública é HTML.
- Use `toHTML(element, extensions)` e `toJSON(element, extensions)` para serializar elementos DOM de acordo com as extensões.

Veja o exemplo completo em [Salvar e restaurar HTML](/yurich/#save-and-restore-html).

## Integração com React {#react-integration}

[Estado reativo no React](/yurich/features/react-state/) · [useToolbarButton](/yurich/api/use-editor/#use-toolbar-button)

- Crie o editor com `useEditor`, passe a instância para `EditorProvider` e exiba a área editável com `EditorContent`.
- No provider, acesse o editor com `useEditorContext` e vincule os botões com `useToolbarButton`. Acompanhe o formato ativo com `useIsActive` ou um valor calculado com `useEditorState`.
- Estilize a área com `className` e dê um nome ou descrição acessível com `ariaLabel` ou `ariaDescribedBy`.

Veja [Extensões personalizadas](/yurich/extensions/) para adicionar formatos, blocos ou comandos. As assinaturas estão na [referência da API](/yurich/api/).
