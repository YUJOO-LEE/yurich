# Содержимое {#content}

Вставляйте содержимое в позицию курсора или заменяйте выделение. В режиме чтения и во время композиции IME редактор игнорирует правки.

{{member:insert-text}}

Вставляет текст или заменяет выделенный фрагмент. Сохраняет переносы строк и обрабатывает теги HTML как текст.

{{example:insert-text}}

{{member:insert-html}}

Перед вставкой применяет схему для HTML из буфера обмена. Для примера подключите `Bold`.

{{example:insert-html}}

{{member:replace-selection}}

Заменяет выделенный диапазон текстом. Пустая строка удаляет выделение. Если установлен только курсор, документ не меняется.

| Параметр | Тип | Описание |
| --- | --- | --- |
| `text` | `string` | Текст, заменяющий выделение. |

{{example:replace-selection}}

{{member:get-text}}

Возвращает текст с переносами строк между блоками и на месте элементов `<br>`.

{{example:get-text}}

{{member:get-character-count}}

`getCharacterCount()` и `maxLength` используют один способ подсчёта. `👍🏽`, `👨‍👩‍👧‍👦` и перенос строки считаются за один символ каждый.

{{example:get-character-count}}

{{member:get-word-count}}

Считает выделенные `Intl.Segmenter` слова, содержащие буквы или цифры.

{{example:get-word-count}}

{{member:is-empty}}

Возвращает `true`, если нет текста, изображений, таблиц и задач. Пустые строки не учитываются, пробелы считаются текстом.

{{example:is-empty}}

{{member:clear-content}}

Очищает документ. Одной отменой можно вернуть прежнее содержимое.

{{example:clear-content}}

{{member:change}}

Выполняет правку в DOM, нормализует документ и записывает изменение в историю.

{{example:change}}

[getHTML](/yurich/api/editor-instance/#get-html) · [setHTML](/yurich/api/editor-instance/#set-html) · [getJSON](/yurich/api/editor-instance/#get-json)
