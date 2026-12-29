# Définir une extension {#extension-object}

Un objet `Extension` permet de définir des attributs, plusieurs commandes ou un état actif propre. L’exemple enregistre un identifiant numérique sur un élément `<cite>`.

Sélectionnez **{{copy:citationTitle}}** et cliquez sur **{{copy:citation}}**. Le HTML affiche `<cite data-id="42">{{copy:citationTitle}}</cite>`. Un second clic enlève la mise en forme et conserve le titre.

{{example:citation}}

Ajoutez `Citation` à la liste des extensions. Sélectionnez du texte puis appelez `editor.execute('setCitation', '42')`. Vérifiez le résultat avec `editor.getHTML()` et synchronisez le bouton de la barre d’outils avec `useIsActive(editor, 'citation')`.

[Vérifier une extension](/yurich/extensions/verify/)
