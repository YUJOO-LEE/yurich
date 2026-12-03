# Lire, remplacer et annuler {#editor-instance}

{{example:api-document}}

`getHTML()` renvoie le HTML, `getJSON()` renvoie l’arbre du document. `setHTML` remplace le document et ajoute une étape d’annulation par défaut. `{ history: false }` vide l’historique. Avant le premier montage, l’appel définit le contenu initial.

`history` gère l’annulation et le rétablissement. `subscribe` observe le contenu, la sélection et l’historique et renvoie une fonction de désabonnement. `el` vaut `null` avant le premier montage.

[Envoyer ou restaurer du HTML](/yurich/#save-and-restore-html) · [Édition et historique](/yurich/features/history/)
