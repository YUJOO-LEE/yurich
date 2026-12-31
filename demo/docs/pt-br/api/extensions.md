# Extensões {#extensions}

Registre as extensões em `useEditor({ extensions })` antes de usar os comandos.

## Extensões integradas {#built-in}

`import { Bold, Link, Heading } from 'yurich'`

| Formato | Comando |
| --- | --- |
| [`Bold`](/yurich/features/bold/) | `toggleBold` |
| [`Italic`](/yurich/features/italic/) | `toggleItalic` |
| [`Underline`](/yurich/features/underline/) | `toggleUnderline` |
| [`Strikethrough`](/yurich/features/strikethrough/) | `toggleStrikethrough` |
| [`Code`](/yurich/features/code/) | `toggleCode` |
| [`Link`](/yurich/features/link/) | `setLink`, `removeLink` |
| [`Heading`](/yurich/features/heading/) | `setHeading` com um número de 1 a 6, `removeHeading` |
| [`OrderedList`](/yurich/features/ordered-list/) | `toggleOrderedList` |
| [`UnorderedList`](/yurich/features/unordered-list/) | `toggleUnorderedList` |
| [`Blockquote`](/yurich/features/blockquote/) | `toggleBlockquote` |
| [`CodeBlock`](/yurich/features/code-block/) | `toggleCodeBlock` |
| [`TextAlign`](/yurich/features/text-align/) | `alignLeft`, `alignCenter`, `alignRight`, `alignJustify` |

[Image](/yurich/api/image/) · [Mention, SlashCommands, Suggestion](/yurich/api/suggestion/)

[TaskList](/yurich/api/task-list/) · [Table](/yurich/api/table/) · [CodeHighlight](/yurich/api/code-highlight/) (v0.7+)

{{member:mark}}

Use tags em minúsculas. Ambas as funções criam o comando com `toggle` seguido pelo nome com a inicial maiúscula.

{{example:mark}}

[toggleHighlight](/yurich/extensions/mark/)

{{member:block}}

{{example:block}}

[toggleCallout](/yurich/extensions/block/)

{{member:extension}}

Use estes campos para definir um objeto `Extension`. Veja um exemplo de validação de atributos e comandos em [Definir uma extensão](/yurich/extensions/extension-object/).

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `name` | `string` | Nome único da extensão |
| `marks?` | `MarkSpec[]` | Elementos em linha, tipos JSON, aliases e regras de atributos |
| `blocks?` | `BlockSpec[]` | Elementos de bloco, tipos JSON, aliases e atributos JSON fixos |
| `blockStyles?` | `Record<string, readonly string[]>` | Propriedades e valores CSS permitidos nos blocos |
| `commands?` | `Record<string, CommandFn>` | Mapeia nomes para funções que recebem o editor e um valor |
| `keyboardShortcuts?` | `Record<string, string>` | Mapeia combinações de teclas para comandos |
| `isActive?` | `(editor: EditorInstance, command?: string, value?: unknown) => boolean` | Indica o formato ativo. Ao vincular um botão de alternância personalizado pelo nome do comando, `useToolbarButton` usa esse valor para `aria-pressed`. |

[Extension](/yurich/extensions/reference/) · [editor.execute()](/yurich/api/commands-and-state/#execute)
