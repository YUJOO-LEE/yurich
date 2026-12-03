# Définir une extension {#extension-object}

Un objet `Extension` permet de définir des attributs, plusieurs commandes ou un état actif propre. L’exemple enregistre un identifiant numérique sur un élément `<cite>`.

Sélectionnez **@Ada** et cliquez sur **{{copy:mention}}**. Le HTML affiche `<cite data-id="42">@Ada</cite>`.

{{example:mention}}

Ajoutez `Mention` à la liste des extensions. Sélectionnez du texte puis appelez `editor.execute('setMention', '42')`. Vérifiez le résultat avec `editor.getHTML()` et synchronisez le bouton de la barre d’outils avec `useIsActive(editor, 'mention')`.

[Vérifier une extension](/yurich/extensions/verify/)
