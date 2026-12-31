# Définir une extension {#extension-object}

Un objet `Extension` permet de définir des attributs, plusieurs commandes ou un état actif propre. L’exemple enregistre un identifiant numérique sur un élément `<cite>`.

Sélectionnez **{{copy:citationTitle}}** et cliquez sur **{{copy:citation}}**. Le HTML affiche `<cite data-id="42">{{copy:citationTitle}}</cite>`. Un second clic enlève la mise en forme et conserve le titre.

{{example:citation}}

Le troisième argument de [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) définit l’état du bouton. Sélectionner du texte active le bouton. Si le curseur est dans un titre déjà mis en forme, le bouton apparaît enfoncé et permet de retirer le format.

[Vérifier une extension](/yurich/extensions/verify/)
