# Erweiterungen {#extensions}

Registriere Erweiterungen vor dem ersten Befehl in `useEditor({ extensions })`.

## Integrierte Erweiterungen {#built-in}

`import { Bold, Link, Heading } from 'yurich'`

| Format | Befehl |
| --- | --- |
| [`Bold`](/yurich/features/bold/) | `toggleBold` |
| [`Italic`](/yurich/features/italic/) | `toggleItalic` |
| [`Underline`](/yurich/features/underline/) | `toggleUnderline` |
| [`Strikethrough`](/yurich/features/strikethrough/) | `toggleStrikethrough` |
| [`Code`](/yurich/features/code/) | `toggleCode` |
| [`Link`](/yurich/features/link/) | `setLink`, `removeLink` |
| [`Heading`](/yurich/features/heading/) | `setHeading` mit einer Zahl von 1 bis 6, `removeHeading` |
| [`OrderedList`](/yurich/features/ordered-list/) | `toggleOrderedList` |
| [`UnorderedList`](/yurich/features/unordered-list/) | `toggleUnorderedList` |
| [`Blockquote`](/yurich/features/blockquote/) | `toggleBlockquote` |
| [`CodeBlock`](/yurich/features/code-block/) | `toggleCodeBlock` |
| [`TextAlign`](/yurich/features/text-align/) | `alignLeft`, `alignCenter`, `alignRight`, `alignJustify` |

[Image](/yurich/api/image/) · [Mention, SlashCommands, Suggestion](/yurich/api/suggestion/)

[TaskList](/yurich/api/task-list/) · [Table](/yurich/api/table/) · [CodeHighlight](/yurich/api/code-highlight/) (v0.7+)

{{member:mark}}

Verwende Kleinbuchstaben für Tags. Beide Funktionen bilden den Befehl aus `toggle` und dem Namen mit großem Anfangsbuchstaben.

{{example:mark}}

[toggleHighlight](/yurich/extensions/mark/)

{{member:block}}

{{example:block}}

[toggleCallout](/yurich/extensions/block/)

{{member:extension}}

Mit diesen Feldern definierst du ein `Extension`-Objekt. Ein Beispiel für Attributprüfung und eigene Befehle findest du unter [Erweiterung definieren](/yurich/extensions/extension-object/).

| Feld | Typ | Beschreibung |
| --- | --- | --- |
| `name` | `string` | Eindeutiger Erweiterungsname |
| `marks?` | `MarkSpec[]` | Inline-Tags, JSON-Typen, Aliasse und Attributregeln |
| `blocks?` | `BlockSpec[]` | Block-Tags, JSON-Typen, Aliasse und feste JSON-Attribute |
| `blockStyles?` | `Record<string, readonly string[]>` | Erlaubte CSS-Eigenschaften und Werte auf Blöcken |
| `commands?` | `Record<string, CommandFn>` | Verknüpft Befehlsnamen mit Funktionen, die Editor und Wert erhalten |
| `keyboardShortcuts?` | `Record<string, string>` | Ordnet Tastenkombinationen Befehlen zu |
| `isActive?` | `(editor: EditorInstance, command?: string, value?: unknown) => boolean` | Gibt das aktive Format an. Für eigene Umschaltflächen, die du per Befehlsnamen einbindest, nutzt `useToolbarButton` diesen Wert für `aria-pressed`. |

[Extension](/yurich/extensions/reference/) · [editor.execute()](/yurich/api/commands-and-state/#execute)
