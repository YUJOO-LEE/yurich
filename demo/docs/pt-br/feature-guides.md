# Negrito {#bold}

Adicione `Bold` a `extensions` e conecte o botão com `useToolbarButton(editor, 'toggleBold')`. O hook mantém a seleção e atualiza o estado do botão.

1. Selecione “Yurich” e clique em **{{copy:bold}}**. O resultado inclui `<strong>Yurich</strong>`.
2. Clique novamente para remover.

| Situação | Comportamento |
| --- | --- |
| Atalho | Posicione o cursor e pressione `Mod+B` para digitar em negrito. Pressione novamente para continuar sem negrito. |
| Seleção mista | Se parte já estiver em negrito, toda a seleção é formatada. |
| Atalho de digitação | Digite `**Yurich**` para deixar `Yurich` em negrito. Desfaça uma vez para recuperar os asteriscos. |

# Itálico {#italic}

Ative `Italic` e conecte o botão com `useToolbarButton(editor, 'toggleItalic')`.

1. Selecione “Yurich” e clique em **{{copy:italic}}** para obter `<em>Yurich</em>`.
2. Clique no mesmo botão novamente para remover a formatação.

| Situação | Comportamento |
| --- | --- |
| Atalho | Posicione o cursor e pressione `Mod+I` para digitar em itálico. Pressione novamente para continuar sem itálico. |
| HTML | `<i>` no HTML de entrada é normalizado para `<em>`. |

# Sublinhado {#underline}

Ative `Underline` e chame `toggleUnderline` a partir do botão.

1. Selecione “Yurich” e clique em **{{copy:underline}}**. O resultado inclui `<u>Yurich</u>`.
2. Clique novamente para remover.

| Situação | Comportamento |
| --- | --- |
| No cursor | Ative o formato na posição do cursor para aplicá-lo ao texto que digitar em seguida. |
| Atalho | Use `Mod+U`. |
| `Link` | Para um texto que abre um endereço, ative `Link`. |

# Tachado {#strikethrough}

Ative `Strikethrough` e conecte `toggleStrikethrough`.

1. Selecione “Yurich” e clique em **{{copy:strike}}**. O HTML inclui `<s>Yurich</s>` e o texto permanece.
2. Clique no mesmo botão novamente para remover a formatação.

| Situação | Comportamento |
| --- | --- |
| No cursor | Ative o formato na posição do cursor para aplicá-lo ao texto que digitar em seguida. |
| Atalho | O atalho é `Mod+Shift+S`. |
| HTML | Na entrada, `<del>` é normalizado para `<s>`. |

# Código em linha {#code}

Ative `Code` e chame `toggleCode` para formatar um trecho curto no parágrafo.

1. Selecione “fetch()” e clique em **{{copy:inlineCode}}**. A saída contém `<code>fetch()</code>`.
2. Clique no mesmo botão novamente para remover a formatação.

| Situação | Comportamento |
| --- | --- |
| No cursor | Ative o formato na posição do cursor para aplicá-lo ao texto que digitar em seguida. |
| Várias linhas | Use um [bloco de código](/yurich/pt-br/features/code-block/) para um trecho independente com várias linhas. |

# Link {#link}

Ative `Link` e execute `editor.execute('setLink', { href })`. A seleção é preservada ao pedir a URL.

1. Selecione “{{copy:demoLink}}”, clique em **{{copy:addLink}}** e digite `https://example.com`.
2. Dentro do link, clique em **{{copy:removeLink}}** para removê-lo.

| Situação | Comportamento |
| --- | --- |
| URL | São aceitos `http://`, `https://` e `mailto:`. |
| Sem seleção | Sem seleção, o endereço vira o próprio texto do link. |
| Links automáticos | Com `Link`, pressione Espaço ou Enter após uma URL ou cole a URL para criar um link. |
| Colar sobre texto | Cole uma URL sobre a seleção para vincular o texto selecionado. |

# Imagem {#image}

Registre `Image` de `yurich/image` e vincule o seletor de arquivos com `useToolbarButton(editor, 'pickImage')`. As fotos aparecem na posição original do cursor. Se já tiver uma URL, passe a URL e o texto alternativo para `insertImage`.

1. Posicione o cursor antes de “Yurich” e clique em **{{copy:insertImage}}**.
2. Selecione o logotipo e arraste um canto com o mouse ou o dedo para redimensioná-lo mantendo as proporções.
3. Clique em **{{copy:resizeImage}}** para definir a largura em 48 pixels. Clique em **{{copy:removeImage}}** para remover o logotipo.
4. Clique em **{{copy:chooseImages}}**, cole uma captura de tela ou arraste uma foto para o editor. A prévia aparece só no editor.

| Situação | Comportamento |
| --- | --- |
| Prévia local | Com apenas `Image`, os arquivos selecionados, colados ou arrastados ficam no dispositivo. As prévias locais ficam fora do HTML e do JSON. |
| Seletor próprio | Passe a `FileList` diretamente para `editor.execute('uploadImage', input.files)`. Também é possível passar `File` ou `File[]`. |
| Envio imediato | Com `Image.configure({ upload })`, cada seleção, colagem ou ação de arrastar e soltar envia todos os arquivos em uma única chamada a `upload(files, signal)`. Retorne um array de URLs na ordem dos arquivos, mesmo para uma única imagem. |
| Envio manual | Com `autoUpload: false`, chame `Image.uploadPending(editor)` ao salvar. `upload(files, signal)` recebe todos os arquivos restantes de uma vez. Fotos removidas e imagens com URL são ignoradas. |
| Salvar documento | Salve `editor.getHTML()` depois que `await Image.uploadPending(editor)` terminar com sucesso. Salve em HTML para manter as dimensões. |
| Cancelar envio | Passe `signal` para `fetch`. Remover a última cópia de uma foto cancela a requisição inteira. Você pode reenviar as outras fotos da mesma requisição. |
| Origens permitidas | Limite as origens com `allowSource`. |
| Tamanho | Use `Image.configure({ resize: false })` para ocultar as alças. Ainda é possível alterar o tamanho com `updateImage`. |
| Caracteres | Imagens e textos alternativos não entram no limite de `maxLength`. Os caracteres e as palavras de cada lado da imagem são contados separadamente. |

# Título {#heading}

Ative `Heading` e passe a `setHeading` um número de 1 a 6.

1. Em “{{copy:headingSample}}”, clique em **{{copy:headingTwo}}**. O resultado é `{{copy:headingResult}}`.
2. Use **{{copy:paragraph}}** para voltar.

| Situação | Comportamento |
| --- | --- |
| Atalho de digitação | Digite `#` ou `##` no início de um parágrafo e pressione Espaço para criar um título de nível 1 ou 2. |
| Vários blocos | O comando vale para todos os blocos selecionados. |
| Item da lista | Um item que só contém texto sai da lista ao virar título. Se o item contiver um parágrafo, uma sublista ou uma tabela, ele permanece na lista e só os blocos de texto selecionados mudam. |

# Lista numerada {#ordered-list}

Ative `OrderedList` e use `toggleOrderedList` para passos em sequência.

1. Selecione os dois parágrafos e clique em **{{copy:ordered}}**. O resultado é um `<ol>` com dois `<li>`.
2. Selecione os dois itens e clique no mesmo botão outra vez para voltar aos dois parágrafos.

| Situação | Comportamento |
| --- | --- |
| Atalho de digitação | Digite `1.` no início de um parágrafo e pressione Espaço para iniciar uma lista numerada. |
| Item da lista | Com o cursor em um item, apenas ele é alterado. |
| Item do meio | Remover um item intermediário pode dividir a lista. |
| Sublistas | Ao selecionar um item junto com seus subitens e mudar o tipo de lista, só o item principal muda. A sublista mantém o tipo e o recuo. |

# Lista com marcadores {#unordered-list}

Ative `UnorderedList` e ligue o botão a `toggleUnorderedList`.

1. Selecione “{{copy:unorderedFirst}}” e “{{copy:unorderedSecond}}” e clique em **{{copy:unordered}}**. O HTML tem um `<ul>` com dois `<li>`.
2. Selecione os dois itens e clique no mesmo botão outra vez para voltar aos dois parágrafos.

| Situação | Comportamento |
| --- | --- |
| Atalho de digitação | Digite `-` no início de um parágrafo e pressione Espaço para iniciar uma lista com marcadores. |
| Trocar tipo de lista | Com `OrderedList` também ativo, é possível mudar o tipo apenas dos itens selecionados. |
| Sublistas | Ao selecionar um item junto com seus subitens e mudar o tipo de lista, só o item principal muda. A sublista mantém o tipo e o recuo. |

# Lista de tarefas {#task-list}

`useEditor({ extensions: [TaskList] })`

1. Marque **{{copy:buy}}**. Só a primeira tarefa fica concluída.
2. Pressione Enter no final de **{{copy:wash}}**. Surge uma tarefa desmarcada.
3. Pressione Enter de novo no item vazio para voltar a um parágrafo.

| Ação | Resultado |
| --- | --- |
| Teclado | `Mod+Enter` Altera o estado da tarefa atual. Também funciona pelo teclado ou pela caixa de seleção. |
| `[ ]` / `[x]` | No início da linha, digite `[ ]` ou `[x]` e um espaço para criar uma tarefa pendente ou concluída. |
| Markdown | `- [ ] {{copy:buy}}` → `- [x] {{copy:buy}}` |
| Tarefas numeradas | Basta registrar `TaskList` para manter o número e a marca de conclusão em `1. [x] {{copy:buy}}`. |

# Tabela {#table}

Registre `Table` e vincule o botão de mesclagem com `useToolbarButton(editor, 'mergeCells')`. O botão fica disponível quando pelo menos duas células formam uma seleção retangular.

1. Arraste de **{{copy:apple}}** até **{{copy:grapes}}** para selecionar as duas células. Clique em **{{copy:mergeCells}}**. Os nomes aparecem em linhas separadas na mesma célula.
2. Clique em **{{copy:splitCell}}**. A linha volta a ter duas células.
3. Clique em **{{copy:addRow}}** e em **{{copy:addColumn}}**. A tabela fica com três linhas e três colunas.

| Ação | Resultado |
| --- | --- |
| Teclado | Tab avança uma célula e Shift+Tab volta. Na última célula, Tab cria uma linha. |
| Exclusão parcial | Ao arrastar para selecionar parte da tabela e texto de um parágrafo fora dela, a exclusão remove apenas o texto selecionado e mantém as células. Essa regra não se aplica quando a seleção inclui a tabela inteira. |
| Salvar | Salve o HTML para manter as mesclagens. O Markdown usa a primeira linha como cabeçalho e perde as mesclagens. |
| HTML | `rowspan` / `colspan` |

# Realce de sintaxe {#code-highlight}

Para realçar a sintaxe, registre apenas `CodeHighlight`. A extensão também inclui [blocos de código](/yurich/features/code-block/).

1. Clique em **TypeScript**. O parágrafo se transforma em um bloco de código TypeScript.
2. No editor, `const`, `string` e `"{{copy:apple}}"` aparecem em cores diferentes.
3. Clique em **{{copy:codeBlock}}**. O mesmo texto volta a ser um parágrafo comum.

| Ação | Resultado |
| --- | --- |
| Escolha da linguagem | `setCodeLanguage` transforma os parágrafos selecionados em blocos de código e define a linguagem sem alterar o texto. |
| Linguagem | A linguagem padrão é JavaScript. Linguagens desconhecidas aparecem sem realce. |
| HTML | As cores aparecem só no editor. O HTML salvo mantém a linguagem sem tags de cor. |
| CSS | Sem suporte a CSS Custom Highlight, o código continua editável sem cores. |

# Citação {#blockquote}

Ative `Blockquote` e ligue o botão a `toggleBlockquote`.

1. Coloque o cursor no parágrafo e clique em **{{copy:quote}}**. A saída é `{{copy:quoteResult}}`.
2. Clique no mesmo botão novamente para remover a formatação.

| Situação | Comportamento |
| --- | --- |
| Atalho de digitação | Digite `>` no início de um parágrafo e pressione Espaço para criar um bloco de citação. |
| Aparência | Estilize a citação na aplicação. |
| Item da lista | Um item que só contém texto sai da lista ao virar citação. Se o item contiver um parágrafo, uma sublista ou uma tabela, ele permanece na lista e só os blocos de texto selecionados mudam. |

# Bloco de código {#code-block}

Ative `CodeBlock` e execute `toggleCodeBlock` para criar um `<pre>`.

1. Clique em **{{copy:codeBlock}}** no parágrafo. O HTML muda para `{{copy:codeBlockResult}}`.
2. Cole duas linhas de texto simples no bloco. A quebra de linha é mantida.

| Situação | Comportamento |
| --- | --- |
| Realce | Para colorir o código e salvar a linguagem, registre apenas [`CodeHighlight`](/yurich/features/code-highlight/). |
| Texto simples | Colar texto simples mantém quebras de linha no bloco. |

# Alinhamento de texto {#text-align}

Ative `TextAlign` e conecte os botões de alinhamento à esquerda, centralizado, à direita e justificado.

1. Clique em **{{copy:center}}** com o cursor no exemplo.
2. Clique em **{{copy:left}}** para alinhar o texto à esquerda novamente.

| Situação | Comportamento |
| --- | --- |
| HTML / JSON | O HTML contém `style="text-align: center"` e o JSON tem `attrs.textAlign` igual a `"center"`. |
| Vários blocos | Vários blocos podem ser alinhados juntos. |
| Reabrir documento | Habilite `TextAlign` também ao carregar o conteúdo. |

# Desfazer e refazer {#history}

O histórico é integrado. Use `useCanUndo` e `useCanRedo` para manter os botões sincronizados.

1. Digite `!` no fim da frase.
2. Clique em **{{copy:undo}}**. O `!` desaparece.
3. Clique em **{{copy:redo}}** para recuperá-lo.

| Situação | Comportamento |
| --- | --- |
| `Mod+Z` | O conteúdo e a seleção são restaurados. |
| Limite do histórico | `historyLimit` vale 100 por padrão. Este exemplo mantém 50 etapas. |
| Trocar de documento | `setHTML(html, { history: false })` inicia um novo histórico. |

# Colagem e esquema {#clipboard}

Registre as extensões para os formatos que deseja preservar na colagem de HTML.

1. Copie o exemplo abaixo e cole no editor.
2. O negrito e o link são preservados. O itálico vira texto sem formatação.
<div class="clipboard-sample"><p data-clipboard-sample><strong>Texto em negrito</strong> · <em>Texto em itálico</em> · <a href="https://example.com/">Link</a></p></div>

| Situação | Comportamento |
| --- | --- |
| Texto formatado | Com `Heading`, `Code` e `Link` ativos, copie do título desta seção até o link de recursos abaixo. Ao colar, o título, o código em linha e o link serão preservados. |
| Texto simples | Texto simples não é interpretado como HTML. |
| `Italic` | Ative `Italic` para preservar o itálico. |

# Composição por IME {#ime}

Use a entrada nativa do navegador e observe o HTML com `onChange`.

1. Digite e confirme “{{copy:imeSample}}” com um IME coreano e verifique a prévia.
2. Confira se “{{copy:imeSample}}” aparece no editor e na saída HTML.

| Situação | Comportamento |
| --- | --- |
| Durante a composição | A normalização é pausada na composição. |
| Prévia | Mantenha a prévia separada. |
| Durante a edição | Chamar `setHTML` em cada alteração substituiria o documento inteiro. |

# Autocompletar {#suggestion}

Registre as extensões de `yurich/suggestion` e coloque uma `SuggestionList` ao lado de `EditorContent`.

1. Digite `@` e pressione Enter para inserir `@{{copy:person}}`. Backspace apaga a menção inteira.
2. No início da linha vazia, digite `/` e escolha **{{copy:headingTwo}}**. Escreva o título para ver o resultado.
3. Depois de um espaço, digite `:` e selecione 🎉 com ↓ e Enter ou com um toque.

| Situação | Comportamento |
| --- | --- |
| ↑ ↓ · Esc · IME | Use ↑ e ↓ para navegar. Esc fecha a lista e mantém a consulta. A busca espera o fim da composição do IME. |
| Busca por nome | Com um array, digite `@John` para encontrar e selecionar `John Smith`. O primeiro espaço encerra a busca. |
| Busca no servidor | Passe o `signal` de `items(query, signal)` para `fetch`. A busca continua quando o componente é renderizado novamente. Alterar o termo ou fechar a lista cancela a solicitação. |
| Lista personalizada | Para personalizar a lista, use `useSuggestion(editor)` no lugar de `SuggestionList`. Aplique `listProps` à lista e `getItemProps(i)` a cada opção. |
| Ao escolher uma pessoa | O ID da primeira menção em um documento vazio fica em `getJSON().content[0].content[0].marks[0].attrs['data-mention-id']` → `"42"`. Valide os IDs colados e as permissões no servidor. |

# Exportação HTML e JSON {#html-and-json}

Use `getHTML()` para gravar um documento reabrível e `getJSON()` para obter dados estruturados.

1. Clique em **{{copy:export}}**.
2. O callback recebe HTML e um nó de texto com a marca `bold` no JSON.

| Situação | Comportamento |
| --- | --- |
| JSON | Trate o JSON como imutável. |
| Reabrir documento | O carregamento usa HTML, como em [Salvar e restaurar HTML](/yurich/pt-br/#save-and-restore-html). |

# Estado reativo no React {#react-state}

Use `useEditorState` para observar um valor derivado do editor. Faça a leitura dentro do seletor.

1. O comprimento inicial de “{{copy:stateSample}}” é {{copy:stateLength}}.
2. Pressione Enter no fim do texto para aumentar o valor em 1.

| Situação | Comportamento |
| --- | --- |
| Caracteres | `getCharacterCount()` e `maxLength` usam a mesma contagem. `👍🏽`, `👨‍👩‍👧‍👦` e uma quebra de linha contam como um caractere cada. |
| Valores simples | Retorne um valor primitivo para um indicador simples. |
| Barra de ferramentas | Use `useToolbarButton` para comandos e `useCanUndo` e `useCanRedo` para o histórico. |
