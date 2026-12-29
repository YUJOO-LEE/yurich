# Historique {#history}

`editor.history` (`EditorHistory`) restaure le contenu et la sélection. La lecture seule bloque l’annulation et le rétablissement.

{{member:undo}}

Annule la dernière modification. Les saisies espacées de moins de 300 ms forment une seule étape.

{{example:undo}}

{{member:redo}}

Rétablit la dernière modification annulée. Une nouvelle modification efface les rétablissements possibles.

{{example:redo}}

{{member:can-undo}}

Renvoie `true` si une annulation est possible. Dans React, utilisez `useCanUndo`.

{{example:can-undo}}

{{member:can-redo}}

Renvoie `true` si un rétablissement est possible. Dans React, utilisez `useCanRedo`.

{{example:can-redo}}

[Édition et historique](/yurich/features/history/)
