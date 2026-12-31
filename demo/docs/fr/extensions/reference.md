# Référence des extensions {#reference}

Ces champs définissent un objet `Extension`. La page [Définir une extension](/yurich/extensions/extension-object/) présente un exemple de validation d’attribut et de commandes personnalisées.

| Champ | Utilisation |
| --- | --- |
| `name` | Nom unique de l’extension |
| `marks` | Balises en ligne, types JSON, alias et règles d’attributs |
| `blocks` | Balises de bloc, types JSON, alias et attributs JSON fixes |
| `blockStyles` | Propriétés et valeurs CSS autorisées sur les blocs |
| `commands` | Associe les noms aux fonctions qui reçoivent l’éditeur et une valeur |
| `keyboardShortcuts` | Associe des combinaisons de touches aux commandes |
| `isActive` | Indique le format actif. Pour un bouton à bascule personnalisé lié par nom de commande, `useToolbarButton` utilise cette valeur pour `aria-pressed`. |

Une règle d’attribut renvoie la valeur à garder ou `null`. Utilisez les méthodes publiques comme `setMark`, `setBlock` et `setBlockStyle`. Pour modifier directement le DOM, utilisez [`editor.change(edit)`](/yurich/api/content/#change) afin de normaliser le résultat et de le consigner dans l’historique. Consultez l’[API des extensions](/yurich/api/commands-and-state/) pour la liste complète.

[mark(), block(), Extension](/yurich/api/extensions/)
