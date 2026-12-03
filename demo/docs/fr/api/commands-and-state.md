# Exécuter les commandes et suivre l’état {#commands-and-state}

{{example:api-commands}}

`execute` lance une commande nommée. `isActive` vérifie la mise en forme de la sélection. L’instance reste stable, utilisez les hooks pour suivre l’état de la barre. Dans `useEditorState`, renvoyez si possible une valeur primitive pour éviter des rendus supplémentaires.

[État React](/yurich/features/react-state/)
