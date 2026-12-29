# Автодополнение {#suggestion}

`yurich/suggestion` (v0.6+) · [Руководство](/yurich/features/suggestion/) · Используйте один `SuggestionList` или один вызов `useSuggestion(editor)` на редактор.

{{member:mention}}

Зарегистрируйте `Mention` для прямой вставки. Для поиска по `@` передайте `items` в `configure`.

| Поле | Тип | Описание |
| --- | --- | --- |
| `id` | `string \| number` | Непустая строка после удаления пробелов по краям или конечное число. |
| `label` | `string` | Имя без начального `@`. |

{{example:mention}}

{{member:insert-mention}}

Вставляет имя в позицию курсора. Проверяйте вставленные идентификаторы и права на сервере. В HTML и JSON идентификатор хранится как строка. В Markdown остаётся только имя.

{{example:insert-mention}}

{{member:suggestion-items}}

В массиве ищется подстрока в `label` без учёта регистра. Функция получает запрос без префикса и возвращает результаты для показа. Передайте `signal` в `fetch`, чтобы отменять устаревшие запросы.

{{example:suggestion-items}}

{{member:slash-commands}}

В начале строки `/` показывает доступные команды. Передайте массив и зарегистрируйте нужные расширения.

{{example:slash-commands}}

{{member:suggestion-options}}

Префикс не может быть пустым или содержать пробелы. Первый пробел завершает поиск. Перед вызовом `onSelect` редактор удаляет префикс и запрос.

{{example:custom-trigger}}

{{member:suggestion-list}}

Кнопки видны только при наличии результатов. По умолчанию `ariaLabel` равен префиксу.

| Поле | Тип | Описание |
| --- | --- | --- |
| `editor` | `EditorInstance` | `useEditor()` |
| `className?` | `string` | CSS |
| `ariaLabel?` | `string` | `aria-label` |

{{member:use-suggestion}}

Возвращает `null`, когда список закрыт. Передайте свойства ниже, чтобы сохранить фокус и управление с клавиатуры.

| Результат | Тип | Описание |
| --- | --- | --- |
| `trigger`, `query` | `string` | `@John` → `@`, `John` |
| `items` | `readonly SuggestionItem[]` | Результаты поиска |
| `activeIndex` | `number` | Индекс подсвеченного пункта от 0 |
| `loading` | `boolean` | Ожидание ответа |
| `error?` | `unknown` | Ошибка поиска |
| `select` | `(index: number) => void` | Выбрать пункт |
| `close` | `() => void` | Закрыть без удаления текста |
| `listProps` | `object` | `role="listbox"`, `id`, `aria-busy` |
| `getItemProps` | `(index: number) => object` | `role="option"`, `id`, `tabIndex`, `aria-selected`, `onMouseDown`, `onClick` |

{{example:use-suggestion}}

[Автодополнение](/yurich/features/suggestion/) · [getSelectionRect()](/yurich/api/selection/#get-selection-rect)
