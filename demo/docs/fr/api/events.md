# Événements {#events}

Recevez les changements en HTML ou JSON, ou suivez aussi la sélection et l’historique.

{{member:on-change}}

Transmettez ce rappel à `useEditor` pour recevoir le HTML au plus une fois par image. Avec `history: false`, un HTML identique peut déclencher le rappel.

{{example:on-change}}

{{member:on-change-json}}

Reçoit le JSON au plus une fois par image. Les blocs de premier niveau figurent dans `doc.content`.

{{example:on-change-json}}

{{member:subscribe}}

Écoute les changements de contenu, de sélection, de mode, d’historique et d’extensions. Appelez la fonction renvoyée pour vous désabonner.

{{example:subscribe}}

{{member:revision}}

Augmente quand le contenu, la sélection, le mode, l’historique ou le schéma change. Le remplacement d’une commande peut avertir les abonnés sans modifier ce nombre. Suivez son état avec `useIsActive`.

{{example:revision}}
