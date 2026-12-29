# Autocompletar {#suggestion}

`yurich/suggestion` (v0.6+) · [Guia](/yurich/features/suggestion/) · Use apenas um `SuggestionList` ou `useSuggestion(editor)` por editor.

{{member:mention}}

Registre `Mention` para inserir diretamente. Passe `items` a `configure` para buscar com `@`.

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `id` | `string \| number` | Texto não vazio após remover espaços nas bordas ou número finito. |
| `label` | `string` | Nome sem o `@` inicial. |

{{example:mention}}

{{member:insert-mention}}

Insere o nome na posição do cursor. Valide os IDs colados e as permissões no servidor. HTML e JSON guardam o ID como string. Markdown mantém apenas o nome exibido.

{{example:insert-mention}}

{{member:suggestion-items}}

Em arrays, a busca procura trechos de `label` sem diferenciar maiúsculas e minúsculas. Uma função recebe a consulta sem o gatilho e retorna os resultados a exibir. Passe `signal` a `fetch` para cancelar solicitações antigas.

{{example:suggestion-items}}

{{member:slash-commands}}

No início da linha, `/` mostra os comandos disponíveis. Passe um array e registre as extensões correspondentes.

{{example:slash-commands}}

{{member:suggestion-options}}

O gatilho precisa ter ao menos um caractere e não pode conter espaços. O primeiro espaço encerra a busca. O editor remove o gatilho e a consulta antes de chamar `onSelect`.

{{example:custom-trigger}}

{{member:suggestion-list}}

Exibe botões apenas com resultados. `ariaLabel` usa o gatilho por padrão.

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `editor` | `EditorInstance` | `useEditor()` |
| `className?` | `string` | CSS |
| `ariaLabel?` | `string` | `aria-label` |

{{member:use-suggestion}}

Retorna `null` quando a lista está fechada. Aplique as props abaixo para manter o foco e a navegação pelo teclado.

| Retorno | Tipo | Descrição |
| --- | --- | --- |
| `trigger`, `query` | `string` | `@John` → `@`, `John` |
| `items` | `readonly SuggestionItem[]` | Resultados atuais |
| `activeIndex` | `number` | Índice ativo a partir de 0 |
| `loading` | `boolean` | Aguardando resultados |
| `error?` | `unknown` | Erro de busca |
| `select` | `(index: number) => void` | Escolhe um resultado |
| `close` | `() => void` | Fecha sem apagar o texto |
| `listProps` | `object` | `role="listbox"`, `id`, `aria-busy` |
| `getItemProps` | `(index: number) => object` | `role="option"`, `id`, `tabIndex`, `aria-selected`, `onMouseDown`, `onClick` |

{{example:use-suggestion}}

[Autocompletar](/yurich/features/suggestion/) · [getSelectionRect()](/yurich/api/selection/#get-selection-rect)
