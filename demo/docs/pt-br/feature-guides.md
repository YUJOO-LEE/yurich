# Negrito {#bold}

Adicione `Bold` a `extensions` e ligue o botão a `toggleBold`.

Selecione “Yurich” e clique em **{{copy:bold}}**. O resultado inclui `<strong>Yurich</strong>`. Clique novamente para remover. Digite `**Yurich**` para deixar `Yurich` em negrito. Desfaça uma vez para recuperar os asteriscos.

O atalho é `Mod+B`. Posicione o cursor e pressione `Mod+B` para digitar em negrito. Pressione novamente para continuar sem negrito. Se parte já estiver em negrito, toda a seleção é formatada.

# Itálico {#italic}

Ative `Italic` e ligue `toggleItalic` ao botão. Preserve a seleção com `onMouseDown`.

Selecione “Yurich” e clique em **{{copy:italic}}** para obter `<em>Yurich</em>`.

Posicione o cursor e pressione `Mod+I` para digitar em itálico. Pressione novamente para continuar sem itálico. `<i>` no HTML de entrada é normalizado para `<em>`.

# Sublinhado {#underline}

Ative `Underline` e chame `toggleUnderline` a partir do botão.

Selecione “Yurich” e clique em **{{copy:underline}}**. O resultado inclui `<u>Yurich</u>`. Clique novamente para remover.

Ative o formato na posição do cursor para aplicá-lo ao texto que digitar em seguida. Use `Mod+U`. Para um texto que abre um endereço, ative `Link`.

# Tachado {#strikethrough}

Ative `Strikethrough` e conecte `toggleStrikethrough`.

Selecione “Yurich” e clique em **{{copy:strike}}**. O HTML inclui `<s>Yurich</s>` e o texto permanece.

Ative o formato na posição do cursor para aplicá-lo ao texto que digitar em seguida. O atalho é `Mod+Shift+S`. Na entrada, `<del>` é normalizado para `<s>`.

# Código em linha {#code}

Ative `Code` e chame `toggleCode` para formatar um trecho curto no parágrafo.

Selecione “fetch()” e clique em **{{copy:inlineCode}}**. A saída contém `<code>fetch()</code>`.

Ative o formato na posição do cursor para aplicá-lo ao texto que digitar em seguida. Use um [bloco de código](/yurich/pt-br/features/code-block/) para um trecho independente com várias linhas.

# Link {#link}

Ative `Link` e execute `editor.execute('setLink', { href })`. A seleção é preservada ao pedir a URL.

Selecione “{{copy:demoLink}}”, clique em **{{copy:addLink}}** e digite `https://example.com`. Dentro do link, clique em **{{copy:removeLink}}** para removê-lo.

São aceitos `http://`, `https://` e `mailto:`. Sem seleção, o endereço vira o próprio texto do link. Com `Link`, pressione Espaço ou Enter após uma URL ou cole a URL para criar um link. Cole uma URL sobre a seleção para vincular o texto selecionado.

# Título {#heading}

Ative `Heading` e passe a `setHeading` um número de 1 a 6.

Em “{{copy:headingSample}}”, clique em **{{copy:headingTwo}}**. O resultado é `{{copy:headingResult}}`. Use **{{copy:paragraph}}** para voltar. Digite `#` ou `##` no início de um parágrafo e pressione Espaço para criar um título de nível 1 ou 2.

O comando vale para todos os blocos selecionados. Um item convertido em título sai da lista.

# Lista numerada {#ordered-list}

Ative `OrderedList` e use `toggleOrderedList` para passos em sequência.

Selecione os dois parágrafos e clique em **{{copy:ordered}}**. O resultado é um `<ol>` com dois `<li>`. Digite `1.` no início de um parágrafo e pressione Espaço para iniciar uma lista numerada.

Com o cursor em um item, apenas ele é alterado. Remover um item intermediário pode dividir a lista.

# Lista com marcadores {#unordered-list}

Ative `UnorderedList` e ligue o botão a `toggleUnorderedList`.

Selecione “{{copy:unorderedFirst}}” e “{{copy:unorderedSecond}}” e clique em **{{copy:unordered}}**. O HTML tem um `<ul>` com dois `<li>`. Digite `-` no início de um parágrafo e pressione Espaço para iniciar uma lista com marcadores.

Com `OrderedList` também ativo, é possível mudar o tipo apenas dos itens selecionados.

# Citação {#blockquote}

Ative `Blockquote` e ligue o botão a `toggleBlockquote`.

Coloque o cursor no parágrafo e clique em **{{copy:quote}}**. A saída é `{{copy:quoteResult}}`. Digite `>` no início de um parágrafo e pressione Espaço para criar um bloco de citação.

Estilize a citação na aplicação. Transformar um item em citação o tira da lista.

# Bloco de código {#code-block}

Ative `CodeBlock` e execute `toggleCodeBlock` para criar um `<pre>`.

Clique em **{{copy:codeBlock}}** no parágrafo. O HTML muda para `{{copy:codeBlockResult}}`.

Colar texto simples mantém quebras de linha no bloco. Adicione realce de sintaxe na aplicação.

# Alinhamento de texto {#text-align}

Ative `TextAlign` e conecte os botões de alinhamento à esquerda, centralizado, à direita e justificado.

Clique em **{{copy:center}}** com o cursor no exemplo. O HTML contém `style="text-align: center"` e o JSON tem `attrs.textAlign` igual a `"center"`.

Vários blocos podem ser alinhados juntos. Habilite `TextAlign` também ao carregar o conteúdo.

# Desfazer e refazer {#history}

O histórico é integrado. Use `useCanUndo` e `useCanRedo` para manter os botões sincronizados.

Edite o texto, clique em **{{copy:undo}}** e depois em **{{copy:redo}}**. O conteúdo e a seleção são restaurados.

`historyLimit` vale 100 por padrão. `setHTML(html, { history: false })` inicia um novo histórico.

# Colagem e esquema {#clipboard}

Registre as extensões para os formatos que deseja preservar na colagem de HTML.

Copie o exemplo abaixo e cole no editor. O negrito e o link são preservados. O itálico vira texto sem formatação.
<div class="clipboard-sample"><p data-clipboard-sample><strong>Texto em negrito</strong> · <em>Texto em itálico</em> · <a href="https://example.com/">Link</a></p></div>

Com `Heading`, `Code` e `Link` ativos, copie do título desta seção até o link de recursos abaixo. Ao colar, o título, o código em linha e o link serão preservados. Texto simples não é interpretado como HTML e soltar conteúdo é desativado. Ative `Italic` para preservar o itálico.

# Composição por IME {#ime}

Use a entrada nativa do navegador e observe o HTML com `onChange`.

Digite e confirme “한글” com um IME coreano e verifique a prévia. A normalização é pausada na composição.

Mantenha a prévia separada. Chamar `setHTML` em cada alteração substituiria o documento inteiro.

# Exportação HTML e JSON {#html-and-json}

Use `getHTML()` para gravar um documento reabrível e `getJSON()` para obter dados estruturados.

Clique em **{{copy:export}}**. O callback recebe HTML e um nó de texto com a marca `bold` no JSON.

Trate o JSON como imutável. O carregamento usa HTML, como em [Salvar e restaurar HTML](/yurich/pt-br/#save-and-restore-html).

# Estado reativo no React {#react-state}

Use `useEditorState` para observar um valor derivado do editor. Faça a leitura dentro do seletor.

O comprimento inicial de “{{copy:stateSample}}” é {{copy:stateLength}}. Pressione Enter no fim do texto para aumentar o valor em 1. `getCharacterCount()` e `maxLength` usam a mesma contagem. `👍🏽`, `👨‍👩‍👧‍👦` e uma quebra de linha contam como um caractere cada.

Retorne um valor primitivo para um indicador simples. Use `useIsActive` e os hooks de histórico para estados específicos.
