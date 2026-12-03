# Criar um bloco personalizado {#block}

Use `block()` para formatar um parágrafo inteiro. Coloque o cursor no parágrafo e clique em **{{copy:callout}}**. O parágrafo passa a ser um bloco `<aside>`.

{{example:custom-block}}

## Resultado {#result}

No HTML retornado por `editor.getHTML()`, o parágrafo inteiro vira um bloco `<aside>`.

```html
{{copy:calloutResult}}
```

Abaixo está o primeiro bloco do documento retornado por `editor.getJSON()`. Seu `type` é `callout`, o nome registrado com `block()`.

```json
{
  "type": "callout",
  "content": [
    { "type": "text", "text": {{js:calloutSample}} }
  ]
}
```

[Verificar uma extensão](/yurich/extensions/verify/)
