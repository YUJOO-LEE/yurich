# Créer un éditeur {#use-editor}

{{example:api-options}}

`extensions` est obligatoire. `initialValue` est le HTML initial, lu une fois. `historyLimit` vaut 100 par défaut. `sanitize` vaut `true` et contrôle l’assainissement du HTML de sortie.

`onChange` fournit le HTML et `onChangeJSON` fournit le JSON. Les changements sont signalés au plus une fois par image. `{ history: false }` peut déclencher un rappel même si le HTML est identique.
