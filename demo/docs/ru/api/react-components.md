# Покажите редактируемое поле {#react-components}

Поместите `EditorContent` в `EditorProvider`. Потомки получают редактор через `useEditorContext()`. `className` задаёт класс CSS, `ariaLabel` называет поле, а `ariaDescribedBy` указывает ID подсказки. Повторное монтирование с тем же экземпляром сохраняет содержимое и историю. Перетаскивание отключено.

{{example:api-components}}

[Быстрый старт](/yurich/#quick-start)
