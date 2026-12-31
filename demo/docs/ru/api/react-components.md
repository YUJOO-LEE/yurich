# Компоненты React {#react-components}

Передайте редактор через `EditorProvider` и выведите поле с помощью `EditorContent`.

{{member:editor-provider}}

Передайте результат `useEditor()` в `editor`. В дочерних компонентах используйте `useEditorContext()`.

{{example:editor-provider}}

{{member:editor-content}}

Повторное монтирование поля с тем же экземпляром сохраняет содержимое и историю. Подключите `Image`, чтобы вставлять файлы изображений из буфера обмена или перетаскивать их в редактор.

**`EditorContentProps`**

| Свойство | Тип | Описание |
| --- | --- | --- |
| `className?` | `string` | Класс CSS для поля. |
| `ariaLabel?` | `string` | Доступное имя поля. |
| `ariaDescribedBy?` | `string` | ID элемента с подсказкой. |
| `placeholder?` | `string` | Подсказка, которую CSS показывает в пустом поле. |

{{example:editor-content}}

`placeholder` задаёт полю атрибут `aria-placeholder`. Если нет ни текста, ни изображений, ни таблиц, ни задач, добавляется `data-empty`. Используйте CSS для отображения подсказки.

```css
.body[data-empty]:not(:focus)::before {
  content: attr(aria-placeholder);
  float: inline-start;
  height: 0;
  pointer-events: none;
  color: #767676;
}
```

[Быстрый старт](/yurich/#quick-start)
