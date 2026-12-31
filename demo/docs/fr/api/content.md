# Contenu {#content}

Insérez du contenu au niveau du curseur ou remplacez la sélection. Les modifications sont bloquées en lecture seule et pendant la composition.

{{member:insert-text}}

Insère du texte brut en conservant les sauts de ligne. Les balises HTML restent du texte.

{{example:insert-text}}

{{member:insert-html}}

Filtre le HTML comme lors du collage. Activez `Bold` pour cet exemple.

{{example:insert-html}}

{{member:replace-selection}}

Remplace uniquement la sélection. Une chaîne vide la supprime. Un simple curseur ne modifie rien.

| Paramètre | Type | Description |
| --- | --- | --- |
| `text` | `string` | Texte brut de remplacement. |

{{example:replace-selection}}

{{member:get-text}}

Renvoie le texte brut avec des sauts de ligne entre les blocs et à chaque `<br>`.

{{example:get-text}}

{{member:get-character-count}}

`getCharacterCount()` et `maxLength` comptent de la même façon. `👍🏽`, `👨‍👩‍👧‍👦` et un saut de ligne comptent chacun pour un caractère.

{{example:get-character-count}}

{{member:get-word-count}}

Compte les segments de mots de `Intl.Segmenter` contenant une lettre ou un chiffre.

{{example:get-word-count}}

{{member:is-empty}}

Renvoie `true` si le document ne contient ni texte, ni image, ni tableau, ni tâche. Les lignes vides ne comptent pas, les espaces comptent.

{{example:is-empty}}

{{member:clear-content}}

Vide le document. Une seule annulation restaure le contenu.

{{example:clear-content}}

{{member:change}}

Modifie le DOM, normalise le document puis inscrit le changement dans l’historique.

{{example:change}}

[getHTML](/yurich/api/editor-instance/#get-html) · [setHTML](/yurich/api/editor-instance/#set-html) · [getJSON](/yurich/api/editor-instance/#get-json)
