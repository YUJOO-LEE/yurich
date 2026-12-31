# Форматирование {#commands-and-state}

Запускайте команды зарегистрированных расширений и проверяйте форматирование выделения.

{{member:execute}}

Выполняет команду по имени. Неизвестная команда вызывает ошибку. Для примера нужны `Bold` и `Heading`.

| Параметр | Тип | Описание |
| --- | --- | --- |
| `command` | `string` | Имя команды для выполнения. |
| `value?` | `unknown` | Значение для команды. |

{{example:execute}}

[`Mention`](/yurich/api/suggestion/#insert-mention) (`yurich/suggestion` v0.6+) · `editor.execute('insertMention', { id: '42', label: '{{copy:person}}' })` → `@{{copy:person}}`

{{member:clear-formatting}}

Удаляет строчное форматирование и ссылки из выделения, сохраняя текст и структуру блоков. Зарегистрированная команда с таким именем имеет приоритет.

{{example:clear-formatting}}

{{member:is-active}}

Проверяет, активна ли команда или расширение. Для кнопки React используйте [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button). Чтобы отслеживать только активное состояние, используйте [`useIsActive`](/yurich/api/use-editor/#use-is-active).

{{example:is-active}}

{{member:toggle-mark}}

Снимает форматирование, если оно охватывает всё выделение, иначе применяет его. У курсора переключает формат следующего символа.

{{example:toggle-mark}}

{{member:set-mark}}

Проверяет атрибуты перед применением или обновлением разметки. В позиции курсора вставляет и форматирует `text`.

{{example:set-mark}}

{{member:remove-mark}}

Снимает форматирование с выделения или со всего фрагмента с этой разметкой вокруг курсора.

{{example:remove-mark}}

{{member:is-mark-active}}

Проверяет форматирование всего выделения или позиции ввода.

{{example:is-mark-active}}

{{member:set-block}}

Преобразует выделенные блоки в элементы с зарегистрированным тегом. Для абзаца используйте `p`.

{{example:set-block}}

{{member:toggle-block}}

Если все блоки имеют указанный тег, превращает их в абзацы. В остальных случаях применяет тег.

{{example:toggle-block}}

{{member:is-block-active}}

Проверяет, соответствует ли каждый выделенный блок тегу.

{{example:is-block-active}}

{{member:toggle-list}}

Включает или выключает нумерованный (`ol`) или маркированный (`ul`) список. Если выделить пункт вместе с подпунктами и сменить тип списка, изменится только родительский пункт. Вложенный список сохранит тип и отступ.

[`TaskList`](/yurich/api/task-list/) · `editor.toggleList('task')` · `editor.isListActive('task')`

{{example:toggle-list}}

{{member:is-list-active}}

Проверяет, входят ли все выделенные блоки в список указанного типа. При совместном выделении учитывается тип родительского списка.

{{example:is-list-active}}

{{member:set-block-style}}

Применяет к выделенным блокам свойство и значение, разрешённые в `blockStyles`.

{{example:set-block-style}}

{{member:get-block-style}}

Возвращает значение встроенного стиля первого выделенного блока или `null`, если стиль не задан.

{{example:get-block-style}}

[Состояние React](/yurich/features/react-state/)

[useToolbarButton](/yurich/api/use-editor/#use-toolbar-button) · [useEditorState](/yurich/api/use-editor/#use-editor-state) · [useIsActive](/yurich/api/use-editor/#use-is-active)
