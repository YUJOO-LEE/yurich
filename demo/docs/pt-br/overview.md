# Sobre o Yurich {#overview}

Yurich é um editor de texto rico para formulários, posts e comentários em React. Escolha os formatos, monte a barra de ferramentas no app e salve o resultado em HTML.

## Monte a barra que sua tela precisa {#highlights}

Em um app com React 18 ou mais recente, execute `npm install yurich`. O Yurich usa os pacotes `react` e `react-dom` já instalados, sem trazer outras bibliotecas de execução.

Para comentários, registre `Bold` e `Link` e conecte os comandos aos seus botões. O aplicativo define os controles e estilos. [Teste o negrito](/yurich/features/bold/)

## O que acontece com o texto editado? {#core}

### Salve o próprio HTML editado

O navegador edita o HTML no elemento `contentEditable`. Yurich lê a seleção pela Selection API e modifica o HTML para aplicar o formato. Esse HTML é o documento. Leia-o com `getHTML()` ao enviar o formulário. Os comandos de formatação alteram o DOM diretamente, sem chamar `document.execCommand`. [Salve HTML no formulário](/yurich/#submit-html)

### Decida o que manter ao colar

As extensões ativas definem o HTML permitido. Só com `Bold`, um título colado vira parágrafo e o negrito permanece. As regras valem ao carregar rascunhos e ao exportar HTML sanitizado. [Cole texto formatado](/yurich/features/clipboard/)

### Suporte teclado e composição de texto

O editor oferece uma caixa de texto multilinha acessível e atalhos das extensões. Nomeie o campo com `ariaLabel`. O hook da barra de ferramentas define `aria-pressed` nos botões de alternância. Yurich aguarda a composição do IME terminar para normalizar o bloco. [Veja o comportamento do IME](/yurich/features/ime/)

## Como funciona o botão de negrito {#architecture}

Registrar `Bold` habilita o comando `toggleBold` e permite usar `<strong>` no documento.

1. **App React** A barra de ferramentas chama `toggleBold`.
2. **Núcleo do Yurich** O comando lê a seleção e aplica o negrito.
3. **DOM editável** O texto selecionado é envolvido em `<strong>`.

| Antes | Depois |
| --- | --- |
| `<p>Olá Yurich</p>` | `<p>Olá <strong>Yurich</strong></p>` |

O Yurich registra a alteração e a seleção no histórico. A barra de ferramentas pode usar `useToolbarButton` para saber se a seleção está em negrito.

## Exemplos de uso {#design}

### Formulário de artigo

Registre `Bold` e `Link` para o corpo do artigo. Ao enviar o formulário, leia o HTML com `getHTML()` e envie-o à API junto com os outros campos. [Teste o formulário](/yurich/#submit-html).

### Avisos em uma ferramenta de publicação

Registre um bloco `aside` com `block()` e ligue o comando a um botão na barra de ferramentas. Assim, o aviso é preservado ao salvar e reabrir o documento. [Crie uma extensão](/yurich/extensions/block/).

## Quando usar {#fit}

O Yurich serve para formulários, campos de comentário e ferramentas de publicação com interface própria. A edição precisa de um DOM montado. O armazenamento e a sincronização ficam a cargo do app.

[Referência da API](/yurich/api/)
