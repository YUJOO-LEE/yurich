# Referência de extensões {#reference}

Use estes campos para definir um objeto `Extension`. Veja um exemplo de validação de atributos e comandos em [Definir uma extensão](/yurich/extensions/extension-object/).

| Campo | Uso |
| --- | --- |
| `name` | Nome único da extensão |
| `marks` | Elementos em linha, tipos JSON, aliases e regras de atributos |
| `blocks` | Elementos de bloco, tipos JSON, aliases e atributos JSON fixos |
| `blockStyles` | Propriedades e valores CSS permitidos nos blocos |
| `commands` | Mapeia nomes para funções que recebem o editor e um valor |
| `keyboardShortcuts` | Mapeia combinações de teclas para comandos |
| `isActive` | Indica o formato ativo. Ao vincular um botão de alternância personalizado pelo nome do comando, `useToolbarButton` usa esse valor para `aria-pressed`. |

Uma regra de atributo retorna o valor a preservar ou `null`. Use métodos públicos como `setMark`, `setBlock` e `setBlockStyle`. Se precisar alterar o DOM diretamente, envolva a operação em [`editor.change(edit)`](/yurich/api/content/#change) para normalizar o conteúdo e registrar a edição. Veja todos os métodos na [API de extensões](/yurich/api/commands-and-state/).

[mark(), block(), Extension](/yurich/api/extensions/)
