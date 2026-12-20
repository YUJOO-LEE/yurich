# Sélection {#selection}

Enregistrez la sélection avant d’ouvrir une boîte de dialogue pour reprendre la saisie au même endroit.

{{member:get-selection}}

Enregistre le curseur ou la sélection. Transmettez l’objet d’origine à `restoreSelection()`.

| Valeur renvoyée | Description |
| --- | --- |
| `EditorSelection` | Sélection actuelle. Pour un curseur seul, `collapsed` vaut `true`. |
| `null` | Sélection externe ou composition en cours. |

{{example:get-selection}}

{{member:restore-selection}}

Rétablit le focus et le sens de la sélection. Renvoie `true` si l’opération réussit, `false` après une modification ou pendant la composition.

| Paramètre | Type | Description |
| --- | --- | --- |
| `saved` | `EditorSelection \| null` | Objet original renvoyé par `getSelection()` du même éditeur. `null` empêche la restauration. |

{{example:restore-selection}}

{{member:get-selected-text}}

Renvoie le texte sélectionné avec des sauts de ligne entre les paragraphes, ou une chaîne vide sans sélection.

{{example:get-selected-text}}

{{member:get-selection-rect}}

Renvoie les dimensions et la position dans la fenêtre, ou `null` sans plage. Un curseur peut avoir un rectangle vide.

{{example:get-selection-rect}}

{{member:focus}}

Place le focus sur le champ déjà monté.

{{example:focus}}

[replaceSelection](/yurich/api/content/#replace-selection)
