# Créer un bloc personnalisé {#block}

Utilisez `block()` pour mettre en forme tout un paragraphe. Placez le curseur dans le paragraphe et cliquez sur **{{copy:callout}}**. Le paragraphe devient un bloc `<aside>`.

{{example:custom-block}}

## Résultat {#result}

Dans le HTML renvoyé par `editor.getHTML()`, le paragraphe entier devient un bloc `<aside>`.

```html
{{copy:calloutResult}}
```

Voici le premier bloc du document renvoyé par `editor.getJSON()`. Son `type` est `callout`, le nom enregistré avec `block()`.

```json
{
  "type": "callout",
  "content": [
    { "type": "text", "text": {{js:calloutSample}} }
  ]
}
```

[Vérifier une extension](/yurich/extensions/verify/)
