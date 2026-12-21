# Hooks React {#use-editor}

Importez les hooks depuis `yurich` et appelez-les au niveau supérieur d’un composant React.

{{member:use-editor-hook}}

Renvoie la même instance pendant toute la durée de vie du composant.

| Option | Type | Description |
| --- | --- | --- |
| `extensions` | `Extension[]` | Liste obligatoire des extensions. |
| `initialValue?` | `string` | HTML lu une seule fois. |
| [`readOnly?`](/yurich/api/editor-instance/#set-editable) | `boolean` | Désactive les modifications et suit les changements. (Par défaut `false`) |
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

Suit l’état d’une commande ou d’un format pour un bouton de la barre d’outils.

{{example:use-is-active}}

{{member:use-can-undo}}

Indique si une annulation est possible et suit les changements.

{{example:use-can-undo}}

{{member:use-can-redo}}

Indique si un rétablissement est possible et suit les changements.

{{example:use-can-redo}}

[État React](/yurich/features/react-state/)
