# Расширения {#extensions}

Перед вызовом команд зарегистрируйте расширения в `useEditor({ extensions })`.

## Встроенные расширения {#built-in}

`import { Bold, Link, Heading } from 'yurich'`

| Формат | Команда |
| --- | --- |
| [`Bold`](/yurich/features/bold/) | `toggleBold` |
| [`Italic`](/yurich/features/italic/) | `toggleItalic` |
| [`Underline`](/yurich/features/underline/) | `toggleUnderline` |
| [`Strikethrough`](/yurich/features/strikethrough/) | `toggleStrikethrough` |
| [`Code`](/yurich/features/code/) | `toggleCode` |
| [`Link`](/yurich/features/link/) | `setLink`, `removeLink` |
| [`Heading`](/yurich/features/heading/) | `setHeading` с числом от 1 до 6, `removeHeading` |
| [`OrderedList`](/yurich/features/ordered-list/) | `toggleOrderedList` |
| [`UnorderedList`](/yurich/features/unordered-list/) | `toggleUnorderedList` |
| [`Blockquote`](/yurich/features/blockquote/) | `toggleBlockquote` |
| [`CodeBlock`](/yurich/features/code-block/) | `toggleCodeBlock` |
| [`TextAlign`](/yurich/features/text-align/) | `alignLeft`, `alignCenter`, `alignRight`, `alignJustify` |

[Image](/yurich/api/image/) · [Mention, SlashCommands, Suggestion](/yurich/api/suggestion/)

[TaskList](/yurich/api/task-list/) · [Table](/yurich/api/table/) · [CodeHighlight](/yurich/api/code-highlight/) (v0.7+)

{{member:mark}}

Укажите тег в нижнем регистре. Обе функции создают команду из `toggle` и имени с заглавной буквы.

{{example:mark}}

[toggleHighlight](/yurich/extensions/mark/)

{{member:block}}

{{example:block}}

[toggleCallout](/yurich/extensions/block/)

{{member:extension}}

Эти поля задают объект `Extension`. Пример с проверкой атрибута и своими командами есть в разделе [Определение расширения](/yurich/extensions/extension-object/).

| Поле | Тип | Описание |
| --- | --- | --- |
| `name` | `string` | Уникальное имя расширения |
| `marks?` | `MarkSpec[]` | Строчные теги, типы JSON, псевдонимы и правила атрибутов |
| `blocks?` | `BlockSpec[]` | Блочные теги, типы JSON, псевдонимы и фиксированные атрибуты JSON |
| `blockStyles?` | `Record<string, readonly string[]>` | Разрешённые свойства и значения CSS для блоков |
| `commands?` | `Record<string, CommandFn>` | Связывает имена с функциями, которым передают редактор и значение |
| `keyboardShortcuts?` | `Record<string, string>` | Связывает сочетания клавиш с командами |
| `isActive?` | `(editor: EditorInstance, command?: string, value?: unknown) => boolean` | Возвращает состояние форматирования. Если указать имя команды для своего переключателя, `useToolbarButton` использует это значение для `aria-pressed`. |

[Extension](/yurich/extensions/reference/) · [editor.execute()](/yurich/api/commands-and-state/#execute)
