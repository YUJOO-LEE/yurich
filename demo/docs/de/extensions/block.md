# Eigenen Block erstellen {#block}

Mit `block()` formatierst du einen ganzen Absatz. Setze den Cursor in den Absatz und klicke auf **{{copy:callout}}**. Der Absatz wird zu einem `<aside>`-Block.

{{example:custom-block}}

## Ergebnis {#result}

Im HTML von `editor.getHTML()` ist der gesamte Absatz ein `<aside>`-Block.

```html
{{copy:calloutResult}}
```

Unten steht der erste Block im Dokument, das `editor.getJSON()` zurückgibt. Sein `type` ist `callout`, der mit `block()` registrierte Name.

```json
{
  "type": "callout",
  "content": [
    { "type": "text", "text": {{js:calloutSample}} }
  ]
}
```

[Erweiterung überprüfen](/yurich/extensions/verify/)
