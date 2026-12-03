# Créer une mise en forme en ligne {#mark}

Utilisez `mark()` pour mettre en forme une partie d’une ligne. Sélectionnez **Yurich** et cliquez sur **{{copy:highlight}}**. La balise `<mark>` entoure le mot sélectionné.

{{example:custom-mark}}

## Résultat {#result}

Dans le HTML renvoyé par `editor.getHTML()`, seul **Yurich** est entouré de balises `<mark>`.

```html
{{copy:highlightResult}}
```

Voici le nœud de texte correspondant à **Yurich** dans l’arbre renvoyé par `editor.getJSON()`. Son tableau `marks` contient `highlight`, le nom du format enregistré avec `mark()`.

```json
{
  "type": "text",
  "text": "Yurich",
  "marks": [{ "type": "highlight" }]
}
```

Utilisez des noms de balises en minuscules. `mark()` accepte d’autres balises d’entrée équivalentes via `aliases`.

[Vérifier une extension](/yurich/extensions/verify/)
