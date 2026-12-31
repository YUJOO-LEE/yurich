# Возможности {#features}

Абзацы и переносы строк доступны по умолчанию. Зарегистрируйте расширения для нужных форматов, например полужирного начертания, списков и ссылок. Эти же правила действуют при загрузке, вставке и экспорте.

## Строчные форматы {#inline-formatting}

| Расширение | Команда | Сочетание клавиш |
| --- | --- | --- |
| [`Bold`](/yurich/features/bold/) | `toggleBold` | `Mod+B` |
| [`Italic`](/yurich/features/italic/) | `toggleItalic` | `Mod+I` |
| [`Underline`](/yurich/features/underline/) | `toggleUnderline` | `Mod+U` |
| [`Strikethrough`](/yurich/features/strikethrough/) | `toggleStrikethrough` | `Mod+Shift+S` |
| [`Code`](/yurich/features/code/) | `toggleCode` | |
| [`Link`](/yurich/features/link/) | `setLink`, `removeLink` | |
| [`Image`](/yurich/features/image/) | `pickImage`, `insertImage`, `uploadImage`, `updateImage`, `removeImage` | |

`Mod` означает Command в macOS и Control в Windows и Linux. Строчное форматирование применяется к выделению или к тексту, который вы вводите после включения формата в позиции курсора. Если формат есть только у части выделения, команда применит его ко всему выделенному тексту.

Передайте `{ href: 'https://example.com' }` в `editor.execute('setLink', value)`. При наличии выделения выбранный текст станет ссылкой. Если есть только курсор, URL будет вставлен как текст ссылки. `removeLink` убирает ссылку в выделении или под курсором. Допустимы префиксы `http://`, `https://` и `mailto:`.

## Блоки и списки {#blocks-and-lists}

| Расширение | Команда | Результат |
| --- | --- | --- |
| [`Heading`](/yurich/features/heading/) | `setHeading` с числом от 1 до 6, `removeHeading` | Заголовок или абзац |
| [`OrderedList`](/yurich/features/ordered-list/) | `toggleOrderedList` | Нумерованный список |
| [`UnorderedList`](/yurich/features/unordered-list/) | `toggleUnorderedList` | Маркированный список |
| [`Blockquote`](/yurich/features/blockquote/) | `toggleBlockquote` | Цитата |
| [`TaskList`](/yurich/features/task-list/) | `toggleTaskList`, `toggleTaskChecked` | Список задач |
| [`Table`](/yurich/features/table/) | `insertTable`, `mergeCells`, `splitCell` | Таблица |
| [`CodeHighlight`](/yurich/features/code-highlight/) | `toggleCodeBlock`, `setCodeLanguage` | Подсветка кода |
| [`CodeBlock`](/yurich/features/code-block/) | `toggleCodeBlock` | Блок с сохранением пробелов |

Команды блоков применяются к выбранным блокам. Команды списков изменяют выбранные элементы и при необходимости разделяют список. Если преобразовать пункт, содержащий только текст, в заголовок, цитату или блок кода, он выйдет из списка. Если внутри есть абзац, вложенный список или таблица, пункт остаётся в списке. Меняются только выделенные текстовые блоки.

## Выравнивание текста {#text-alignment}

Подключите [`TextAlign`](/yurich/features/text-align/) и вызовите `alignLeft`, `alignCenter`, `alignRight` или `alignJustify`. Выравнивание сохраняется в `text-align` в HTML и в `attrs.textAlign` в JSON.

## Редактирование и история {#editing-and-history}

[Отмена и повтор](/yurich/features/history/), [Вставка и схема](/yurich/features/clipboard/), [Составной ввод IME](/yurich/features/ime/), [Автодополнение](/yurich/features/suggestion/)

- Редактор использует браузерный ввод и приостанавливает нормализацию, пока IME формирует символы.
- Вставленный HTML фильтруется по активной схеме. Обычный текст остаётся текстом. Подключите `Image`, чтобы вставлять файлы изображений из буфера обмена или перетаскивать их в редактор.
- Используйте `editor.history.undo()` и `editor.history.redo()` или `Mod+Z`, `Mod+Shift+Z` и `Mod+Y`. Вместе с содержимым восстанавливается выделение.
- `useCanUndo(editor)` и `useCanRedo(editor)` синхронизируют состояние кнопок истории.

## HTML и JSON {#html-and-json}

[Экспорт HTML и JSON](/yurich/features/html-and-json/)

- Читайте HTML через `editor.getHTML()` или `onChange`, загружайте через `initialValue` или `editor.setHTML(html)`.
- `editor.getJSON()` и `onChangeJSON` предоставляют структурированный результат. Обращайтесь с возвращённым JSON как с неизменяемым значением. Публичный API загружает HTML.
- `toHTML(element, extensions)` и `toJSON(element, extensions)` сериализуют элемент DOM по правилам заданных расширений.

Полный пример см. в разделе [Сохранение и восстановление HTML](/yurich/#save-and-restore-html).

## Интеграция с React {#react-integration}

[Реактивное состояние в React](/yurich/features/react-state/) · [useToolbarButton](/yurich/api/use-editor/#use-toolbar-button)

- Создайте редактор через `useEditor`, передайте его в `EditorProvider` и смонтируйте поле редактирования через `EditorContent`.
- В провайдере получите редактор через `useEditorContext` и подключите кнопки через `useToolbarButton`. Для активного формата используйте `useIsActive`, для вычисляемых значений — `useEditorState`.
- Для стилей используйте `className`, для доступного имени или описания — `ariaLabel` либо `ariaDescribedBy`.

Чтобы добавить форматы, блоки или команды, см. [Пользовательские расширения](/yurich/extensions/). Сигнатуры приведены в [справочнике API](/yurich/api/).
