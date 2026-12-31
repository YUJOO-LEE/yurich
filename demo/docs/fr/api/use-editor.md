# Hooks React {#use-editor}

Appelez les hooks au niveau supérieur du composant React. Importez `useToolbarButton` depuis `yurich/toolbar` et les autres hooks depuis `yurich`.

{{member:use-editor-hook}}

Renvoie la même instance pendant toute la durée de vie du composant.

| Option | Type | Description |
| --- | --- | --- |
| `extensions` | `Extension[]` | Liste obligatoire des extensions. |
| `initialValue?` | `string` | HTML lu une seule fois. |
| [`readOnly?`](/yurich/api/editor-instance/#set-editable) | `boolean` | Désactive les modifications et suit les changements. (Par défaut `false`) |
| `inputRules?` | `boolean` | Active le formatage automatique à la saisie. Avec `inputRules: false`, les commandes restent disponibles. (Par défaut `true`) |
| `autoLink?` | `boolean` | Avec `Link`, appuyez sur Espace ou Entrée après une URL, ou collez-la pour créer un lien. Collez une URL sur une sélection pour lier le texte sélectionné. (`true`) |
| [`maxLength?`](/yurich/api/content/#get-character-count) | `number` | Nombre maximal de caractères, sans limite par défaut. Seule la partie qui tient dans la limite est collée. |
| [`onChange?`](/yurich/api/events/#on-change) | `(html: string) => void` | Reçoit le HTML mis à jour. |
| [`onChangeJSON?`](/yurich/api/events/#on-change-json) | `(json: DocumentJSON) => void` | Reçoit l’arbre du document mis à jour. |
| `sanitize?` | `boolean` | Filtre le HTML en sortie. (Par défaut `true`) |
| `historyLimit?` | `number` | Nombre maximal d’annulations. (Par défaut `100`) |
| [`markdown?`](/yurich/api/editor-instance/#get-markdown) | `typeof Markdown` | Active l’import et l’export Markdown. |

{{example:use-editor-hook}}

{{member:use-editor-context}}

Renvoie l’éditeur du `EditorProvider` le plus proche. En dehors de celui-ci, une erreur est levée.

{{example:use-editor-context}}

{{member:use-editor-state}}

Met à jour le composant lorsque la valeur choisie change. Renvoyer un nouvel objet à chaque appel provoque des rendus supplémentaires.

{{example:use-editor-state}}

{{member:use-is-active}}

Suivez le format actif pour l’afficher ailleurs que sur un bouton.

{{example:use-is-active}}

{{member:use-toolbar-button}}

Appliquez les propriétés renvoyées à un `<button>`. Le hook définit `type="button"` et désactive le bouton si l’éditeur est en lecture seule ou non monté. Il préserve la sélection et donne le focus à l’éditeur avant d’exécuter la commande.

| Commande | Comportement du bouton |
| --- | --- |
| `toggleBold`, `setHeading` | Met à jour `aria-pressed` selon le format actif, y compris pour les boutons à bascule créés avec `mark()` ou `block()`. |
| `clearFormatting` | Nécessite une sélection. Comme `pickImage`, cette action ponctuelle ne définit pas `aria-pressed`. |
| `removeLink` | Disponible si le curseur ou la sélection se trouve dans un lien. |
| `updateImage`, `removeImage` | Disponible quand une image est sélectionnée. |
| `mergeCells`, `splitCell` | Permet de fusionner au moins deux cellules sélectionnées en rectangle ou de scinder une cellule fusionnée. |

Pour un [bouton personnalisé](/yurich/extensions/extension-object/), passez `action` et éventuellement `state`. Les deux fonctions reçoivent le même éditeur. `action` s’exécute une fois le focus revenu dans l’éditeur.

`state` peut renvoyer `disabled` pour désactiver le bouton et `pressed` pour définir `aria-pressed`. Omettez `pressed` pour une action ponctuelle. Pour gérer le focus vous-même, appelez `editor.execute()` dans votre gestionnaire.

{{example:use-toolbar-button}}

{{member:use-can-undo}}

Indique si une annulation est possible et suit les changements.

{{example:use-can-undo}}

{{member:use-can-redo}}

Indique si un rétablissement est possible et suit les changements.

{{example:use-can-redo}}

[État React](/yurich/features/react-state/)
