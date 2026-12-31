# Хуки React {#use-editor}

Вызывайте хуки на верхнем уровне React-компонента. Импортируйте `useToolbarButton` из `yurich/toolbar`, а остальные хуки из `yurich`.

{{member:use-editor-hook}}

Возвращает один и тот же экземпляр редактора в течение жизни компонента.

| Опция | Тип | Описание |
| --- | --- | --- |
| `extensions` | `Extension[]` | Обязательный список расширений. |
| `initialValue?` | `string` | HTML, который считывается один раз при создании. |
| [`readOnly?`](/yurich/api/editor-instance/#set-editable) | `boolean` | Отключает редактирование. Можно менять во время работы. (По умолчанию `false`) |
| `inputRules?` | `boolean` | Включает автоформатирование при вводе. При `inputRules: false` команды остаются доступны. (По умолчанию `true`) |
| `autoLink?` | `boolean` | С `Link` адрес становится ссылкой после пробела, нажатия Enter или вставки из буфера. Вставьте URL поверх выделенного текста, чтобы сделать его ссылкой. (`true`) |
| [`maxLength?`](/yurich/api/content/#get-character-count) | `number` | Ограничение числа символов. По умолчанию ограничения нет. При вставке добавляется только та часть, которая помещается. |
| [`onChange?`](/yurich/api/events/#on-change) | `(html: string) => void` | Получает обновлённый HTML. |
| [`onChangeJSON?`](/yurich/api/events/#on-change-json) | `(json: DocumentJSON) => void` | Получает обновлённое дерево документа. |
| `sanitize?` | `boolean` | Фильтрует HTML при выводе. (По умолчанию `true`) |
| `historyLimit?` | `number` | Максимальное число шагов отмены. (По умолчанию `100`) |
| [`markdown?`](/yurich/api/editor-instance/#get-markdown) | `typeof Markdown` | Включает импорт и экспорт Markdown. |

{{example:use-editor-hook}}

{{member:use-editor-context}}

Возвращает редактор из ближайшего `EditorProvider`. Без провайдера вызывает ошибку.

{{example:use-editor-context}}

{{member:use-editor-state}}

Повторно отрисовывает компонент при изменении выбранного значения. Если каждый раз возвращать новый объект, отрисовок будет больше.

{{example:use-editor-state}}

{{member:use-is-active}}

Отслеживает активность команды или формата для отображения состояния кнопки на панели.

{{example:use-is-active}}

{{member:use-toolbar-button}}

Передайте полученные свойства элементу `<button>`. Хук задаёт `type="button"` и отключает кнопку, когда редактор не смонтирован или доступен только для чтения. Он сохраняет выделение и переводит фокус в редактор перед выполнением команды.

При передаче имени команды хук также обновляет `aria-pressed`. Для разового действия передайте функцию, которая получит редактор в фокусе. Чтобы управлять фокусом самостоятельно, вызовите `editor.execute()` в своём обработчике событий.

{{example:use-toolbar-button}}

{{member:use-can-undo}}

Отслеживает доступность отмены.

{{example:use-can-undo}}

{{member:use-can-redo}}

Отслеживает доступность повтора.

{{example:use-can-redo}}

[Состояние React](/yurich/features/react-state/)
