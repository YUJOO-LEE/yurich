# Saisie automatique {#suggestion}

`yurich/suggestion` (v0.6+) · [Guide](/yurich/features/suggestion/) · Utilisez une seule instance de `SuggestionList` ou de `useSuggestion(editor)` par éditeur.

{{member:mention}}

Enregistrez `Mention` pour insérer un nom directement. Passez `items` à `configure` pour la recherche avec `@`.

| Champ | Type | Description |
| --- | --- | --- |
| `id` | `string \| number` | Chaîne non vide hors espaces ou nombre fini. |
| `label` | `string` | Nom sans le `@` initial. |

{{example:mention}}

{{member:insert-mention}}

Insère le nom au curseur. Vérifiez les identifiants collés et les autorisations côté serveur. HTML et JSON conservent l’identifiant sous forme de chaîne. Markdown garde uniquement le nom affiché.

{{example:insert-mention}}

{{member:suggestion-items}}

Dans un tableau, la recherche porte sur toute partie de `label`, sans tenir compte de la casse. Une fonction reçoit la requête sans le déclencheur et renvoie les résultats à afficher. Passez `signal` à `fetch` pour annuler les requêtes obsolètes.

{{example:suggestion-items}}

{{member:slash-commands}}

En début de ligne, `/` affiche les commandes disponibles. Passez un tableau et enregistrez les extensions correspondantes.

{{example:slash-commands}}

{{member:suggestion-options}}

Le déclencheur doit contenir au moins un caractère et aucun espace. Le premier espace termine la recherche. Yurich efface le déclencheur et la requête avant d’appeler `onSelect`.

{{example:custom-trigger}}

{{member:suggestion-list}}

Affiche les boutons uniquement en présence de résultats. Par défaut, `ariaLabel` reprend le déclencheur.

| Champ | Type | Description |
| --- | --- | --- |
| `editor` | `EditorInstance` | `useEditor()` |
| `className?` | `string` | CSS |
| `ariaLabel?` | `string` | `aria-label` |

{{member:use-suggestion}}

Renvoie `null` si la liste est fermée. Appliquez les props ci-dessous pour conserver le focus et la navigation au clavier.

| Retour | Type | Description |
| --- | --- | --- |
| `trigger`, `query` | `string` | `@John` → `@`, `John` |
| `items` | `readonly SuggestionItem[]` | Résultats actuels |
| `activeIndex` | `number` | Indice actif à partir de 0 |
| `loading` | `boolean` | En attente des résultats |
| `error?` | `unknown` | Erreur de recherche |
| `select` | `(index: number) => void` | Valider un résultat |
| `close` | `() => void` | Fermer sans effacer la saisie |
| `listProps` | `object` | `role="listbox"`, `id`, `aria-busy` |
| `getItemProps` | `(index: number) => object` | `role="option"`, `id`, `tabIndex`, `aria-selected`, `onMouseDown`, `onClick` |

{{example:use-suggestion}}

[Saisie automatique](/yurich/features/suggestion/) · [getSelectionRect()](/yurich/api/selection/#get-selection-rect)
