# Extensions {#extensions}

Enregistrez les extensions dans `useEditor({ extensions })` avant d’appeler leurs commandes.

## Extensions intégrées {#built-in}

`import { Bold, Link, Heading } from 'yurich'`

| Format | Commande |
| --- | --- |
| [`Bold`](/yurich/features/bold/) | `toggleBold` |
| [`Italic`](/yurich/features/italic/) | `toggleItalic` |
| [`Underline`](/yurich/features/underline/) | `toggleUnderline` |
| [`Strikethrough`](/yurich/features/strikethrough/) | `toggleStrikethrough` |
| [`Code`](/yurich/features/code/) | `toggleCode` |
| [`Link`](/yurich/features/link/) | `setLink`, `removeLink` |
| [`Heading`](/yurich/features/heading/) | `setHeading` avec un nombre de 1 à 6, `removeHeading` |
| [`OrderedList`](/yurich/features/ordered-list/) | `toggleOrderedList` |
| [`UnorderedList`](/yurich/features/unordered-list/) | `toggleUnorderedList` |
| [`Blockquote`](/yurich/features/blockquote/) | `toggleBlockquote` |
| [`CodeBlock`](/yurich/features/code-block/) | `toggleCodeBlock` |
| [`TextAlign`](/yurich/features/text-align/) | `alignLeft`, `alignCenter`, `alignRight`, `alignJustify` |

[Image](/yurich/api/image/) · [Mention, SlashCommands, Suggestion](/yurich/api/suggestion/)

[TaskList](/yurich/api/task-list/) · [Table](/yurich/api/table/) · [CodeHighlight](/yurich/api/code-highlight/) (v0.7+)

{{member:mark}}

Utilisez une balise en minuscules. Les deux fonctions créent une commande avec `toggle` suivi du nom dont la première lettre est en majuscule.

{{example:mark}}

[toggleHighlight](/yurich/extensions/mark/)

{{member:block}}

{{example:block}}

[toggleCallout](/yurich/extensions/block/)

{{member:extension}}

Ces champs définissent un objet `Extension`. La page [Définir une extension](/yurich/extensions/extension-object/) présente un exemple de validation d’attribut et de commandes personnalisées.

| Champ | Type | Description |
| --- | --- | --- |
| `name` | `string` | Nom unique de l’extension |
| `marks?` | `MarkSpec[]` | Balises en ligne, types JSON, alias et règles d’attributs |
| `blocks?` | `BlockSpec[]` | Balises de bloc, types JSON, alias et attributs JSON fixes |
| `blockStyles?` | `Record<string, readonly string[]>` | Propriétés et valeurs CSS autorisées sur les blocs |
| `commands?` | `Record<string, CommandFn>` | Associe les noms aux fonctions qui reçoivent l’éditeur et une valeur |
| `keyboardShortcuts?` | `Record<string, string>` | Associe des combinaisons de touches aux commandes |
| `isActive?` | `(editor: EditorInstance, command?: string, value?: unknown) => boolean` | Indique le format actif. Pour un bouton à bascule personnalisé lié par nom de commande, `useToolbarButton` utilise cette valeur pour `aria-pressed`. |

[Extension](/yurich/extensions/reference/) · [editor.execute()](/yurich/api/commands-and-state/#execute)
