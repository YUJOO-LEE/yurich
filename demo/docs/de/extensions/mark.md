# Inline-Format erstellen {#mark}

Mit `mark()` formatierst du einen Teil einer Zeile. Markiere **Yurich** und klicke auf **{{copy:highlight}}**. Das ausgewählte Wort wird in `<mark>` eingeschlossen.

{{example:custom-mark}}

## Ergebnis {#result}

Im HTML von `editor.getHTML()` steht nur **Yurich** in einem `<mark>`-Element.

```html
{{copy:highlightResult}}
```

Unten steht der Textknoten für **Yurich** im Dokumentbaum, den `editor.getJSON()` zurückgibt. `marks` enthält `highlight`, den mit `mark()` registrierten Formatnamen.

```json
{
  "type": "text",
  "text": "Yurich",
  "marks": [{ "type": "highlight" }]
}
```

Verwende kleingeschriebene Tag-Namen. `mark()` akzeptiert gleichwertige Eingabe-Tags über `aliases`.

[Erweiterung überprüfen](/yurich/extensions/verify/)
