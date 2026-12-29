# Редактор {#editor-instance}

Используйте экземпляр из `useEditor()`, чтобы менять режим редактирования, читать и заменять документ.

{{member:is-editable}}

Возвращает `true`, когда редактирование разрешено. Для обновления элементов управления используйте [useEditorState](/yurich/api/use-editor/#use-editor-state).

{{example:is-editable}}

{{member:set-editable}}

Значение `false` блокирует ввод, вставку, команды, отмену и повтор. Выделение, копирование и загрузка документа остаются доступны. История сохраняется при смене режима.

Если в `useEditor` также передан параметр `readOnly`, при повторном рендеринге режим, заданный через `setEditable()`, сохраняется до изменения значения `readOnly`.

{{example:set-editable}}

{{member:el}}

Редактируемый элемент DOM или `null` до первого монтирования поля.

{{example:el}}

{{member:extensions}}

Зарегистрированные расширения. Поле `name` каждого расширения содержит его имя.

{{example:extensions}}

{{member:get-html}}

Возвращает документ в формате HTML. По умолчанию схема фильтрует теги и атрибуты.

{{example:get-html}}

{{member:set-html}}

Заменяет весь документ. До первого монтирования задаёт начальное содержимое.

| Параметр | Тип | Описание |
| --- | --- | --- |
| `html` | `string` | HTML нового документа. |
| `options.history?` | `boolean` | По умолчанию (`true`) замена добавляет один шаг отмены. Передайте `false`, чтобы очистить историю. |

{{example:set-html}}

{{member:get-json}}

Возвращает дерево документа. Блоки верхнего уровня находятся в `doc.content`. Не изменяйте полученный объект.

{{example:get-json}}

[DocumentJSON, NodeJSON, MarkJSON](/yurich/api/serializers/#document-json)

{{member:get-markdown}}

Подключите `Markdown` из `yurich/markdown` в `useEditor`, чтобы экспортировать документ в Markdown.

{{example:get-markdown}}

{{member:set-markdown}}

Заменяет документ, если подключён `Markdown`. Добавьте `Bold`, чтобы сохранить полужирное начертание в примере.

| Параметр | Тип | Описание |
| --- | --- | --- |
| `source` | `string` | Markdown нового документа. |
| `options.history?` | `boolean` | По умолчанию (`true`) замена добавляет один шаг отмены. Передайте `false`, чтобы очистить историю. |

{{example:set-markdown}}

[Отправка и восстановление HTML](/yurich/#save-and-restore-html) · [Редактирование и история](/yurich/features/history/)

{{member:set-options}}

Обновляет переданные параметры. Для замены документа используйте `setHTML()`. Задайте `initialValue` и `historyLimit` при создании редактора.

{{example:set-options}}

[EditorOptions](/yurich/api/use-editor/#use-editor-hook)

{{member:mount}}

В React эти вызовы выполняют `EditorContent` и `useEditor`. Вызывайте их вручную только для собственного контейнера. Добавляет поле в `host`.

{{member:unmount}}

Отсоединяет поле, сохраняя текст и историю для повторного подключения.

{{member:destroy}}

Отменяет ожидающие уведомления и освобождает ресурсы загрузки. Вызывается при очистке в `useEditor`.
