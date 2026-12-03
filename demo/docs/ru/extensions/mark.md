# Создание строчного формата {#mark}

Используйте `mark()`, чтобы оформить часть строки. Выделите **Yurich** и нажмите **{{copy:highlight}}**. Выделенное слово будет обёрнуто в `<mark>`.

{{example:custom-mark}}

## Результат {#result}

В HTML, который возвращает `editor.getHTML()`, только слово **Yurich** заключено в тег `<mark>`.

```html
{{copy:highlightResult}}
```

Ниже показан текстовый узел **Yurich** в дереве документа, которое возвращает `editor.getJSON()`. В его массиве `marks` указано имя формата `highlight`, зарегистрированное через `mark()`.

```json
{
  "type": "text",
  "text": "Yurich",
  "marks": [{ "type": "highlight" }]
}
```

Пишите имена тегов строчными буквами. Через `aliases` функция `mark()` принимает эквивалентные входные теги.

[Проверка расширения](/yurich/extensions/verify/)
