# Criar uma formatação em linha {#mark}

Use `mark()` para formatar parte de uma linha. Selecione **Yurich** e clique em **{{copy:highlight}}**. A palavra selecionada será envolvida em `<mark>`.

{{example:custom-mark}}

## Resultado {#result}

No HTML retornado por `editor.getHTML()`, apenas **Yurich** fica entre as tags `<mark>`.

```html
{{copy:highlightResult}}
```

Abaixo está o nó de texto de **Yurich** na árvore retornada por `editor.getJSON()`. Seu array `marks` contém `highlight`, o nome do formato registrado com `mark()`.

```json
{
  "type": "text",
  "text": "Yurich",
  "marks": [{ "type": "highlight" }]
}
```

Use nomes de tag em minúsculas. Com `aliases`, `mark()` também aceita tags de entrada equivalentes.

[Verificar uma extensão](/yurich/extensions/verify/)
