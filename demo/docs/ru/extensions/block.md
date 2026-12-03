# Создание своего блока {#block}

Используйте `block()`, чтобы оформить целый абзац. Поставьте курсор в абзац и нажмите **{{copy:callout}}**. Абзац станет блоком `<aside>`.

{{example:custom-block}}

## Результат {#result}

В HTML, который возвращает `editor.getHTML()`, весь абзац становится блоком `<aside>`.

```html
{{copy:calloutResult}}
```

Ниже показан первый блок документа, который возвращает `editor.getJSON()`. Его `type` — `callout`, имя, зарегистрированное через `block()`.

```json
{
  "type": "callout",
  "content": [
    { "type": "text", "text": {{js:calloutSample}} }
  ]
}
```

[Проверка расширения](/yurich/extensions/verify/)
