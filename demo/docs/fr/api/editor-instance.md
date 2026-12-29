# Éditeur {#editor-instance}

Utilisez l’instance renvoyée par `useEditor()` pour changer de mode, lire ou remplacer le document.

{{member:is-editable}}

Vaut `true` si la modification est possible. Pour la barre d’outils, utilisez [useEditorState](/yurich/api/use-editor/#use-editor-state).

{{example:is-editable}}

{{member:set-editable}}

Passez `false` pour bloquer la saisie, le collage, les commandes, l’annulation et le rétablissement. La sélection, la copie et le chargement restent possibles. L’historique est conservé.

Si vous passez aussi `readOnly` à `useEditor`, le mode défini par `setEditable()` est conservé d’un rendu à l’autre tant que la valeur de `readOnly` ne change pas.

{{example:set-editable}}

{{member:el}}

Élément DOM du champ, ou `null` avant son premier montage.

{{example:el}}

{{member:extensions}}

Liste des extensions enregistrées. La propriété `name` identifie chaque extension.

{{example:extensions}}

{{member:get-html}}

Renvoie le HTML du document. Par défaut, le schéma filtre les balises et les attributs.

{{example:get-html}}

{{member:set-html}}

Remplace tout le document. Avant le premier montage, définit le contenu initial.

| Paramètre | Type | Description |
| --- | --- | --- |
| `html` | `string` | HTML du nouveau document. |
| `options.history?` | `boolean` | Par défaut, `true` ajoute une étape d’annulation. `false` efface l’historique. |

{{example:set-html}}

{{member:get-json}}

Renvoie l’arbre du document. Lisez les blocs de premier niveau dans `doc.content` sans modifier le résultat.

{{example:get-json}}

[DocumentJSON, NodeJSON, MarkJSON](/yurich/api/serializers/#document-json)

{{member:get-markdown}}

Activez `Markdown` de `yurich/markdown` dans `useEditor` pour exporter le document en Markdown.

{{example:get-markdown}}

{{member:set-markdown}}

Remplace le document si `Markdown` est activé. L’exemple requiert aussi `Bold` pour conserver le gras.

| Paramètre | Type | Description |
| --- | --- | --- |
| `source` | `string` | Markdown du nouveau document. |
| `options.history?` | `boolean` | Par défaut, `true` ajoute une étape d’annulation. `false` efface l’historique. |

{{example:set-markdown}}

[Envoyer ou restaurer du HTML](/yurich/#save-and-restore-html) · [Édition et historique](/yurich/features/history/)

{{member:set-options}}

Met à jour les options fournies. Utilisez `setHTML()` pour remplacer le document. Définissez `initialValue` et `historyLimit` à la création de l’éditeur.

{{example:set-options}}

[EditorOptions](/yurich/api/use-editor/#use-editor-hook)

{{member:mount}}

Dans React, `EditorContent` et `useEditor` gèrent ces appels. Réservez les appels directs à un conteneur personnalisé. Ajoute le champ à `host`.

{{member:unmount}}

Détache le champ et conserve le contenu et l’historique pour le prochain montage.

{{member:destroy}}

Annule les notifications en attente et libère les ressources d’envoi. `useEditor` l’appelle lors du nettoyage.
