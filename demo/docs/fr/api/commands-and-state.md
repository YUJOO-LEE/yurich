# Mise en forme {#commands-and-state}

Exécutez les commandes des extensions et consultez la mise en forme de la sélection.

{{member:execute}}

Exécute une commande par son nom. Un nom inconnu déclenche une erreur. L’exemple utilise `Bold` et `Heading`.

| Paramètre | Type | Description |
| --- | --- | --- |
| `command` | `string` | Nom de la commande. |
| `value?` | `unknown` | Valeur passée à la commande. |

{{example:execute}}

[`Mention`](/yurich/api/suggestion/#insert-mention) (`yurich/suggestion` v0.6+) · `editor.execute('insertMention', { id: '42', label: '{{copy:person}}' })` → `@{{copy:person}}`

{{member:clear-formatting}}

Supprime la mise en forme en ligne et les liens de la sélection. Le texte et les blocs sont conservés. Une commande enregistrée sous ce nom est prioritaire.

{{example:clear-formatting}}

{{member:is-active}}

Vérifie si une commande ou une extension est active. Pour un bouton React, utilisez [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button). Pour suivre uniquement l’état actif, utilisez [`useIsActive`](/yurich/api/use-editor/#use-is-active).

{{example:is-active}}

{{member:toggle-mark}}

Retire la marque si elle couvre toute la sélection, sinon l’applique. Au curseur, agit sur la prochaine saisie.

{{example:toggle-mark}}

{{member:set-mark}}

Valide les attributs puis applique ou modifie la marque. Au curseur, insère `text` avec la marque.

{{example:set-mark}}

{{member:remove-mark}}

Retire la marque de la sélection ou toute la marque autour du curseur.

{{example:remove-mark}}

{{member:is-mark-active}}

Vérifie la présence de la marque sur toute la sélection ou au point de saisie.

{{example:is-mark-active}}

{{member:set-block}}

Convertit les blocs sélectionnés en utilisant la balise indiquée. `p` désigne un paragraphe.

{{example:set-block}}

{{member:toggle-block}}

Si tous les blocs correspondent, les rétablit en paragraphes. Sinon, applique la balise.

{{example:toggle-block}}

{{member:is-block-active}}

Vérifie si tous les blocs sélectionnés correspondent à la balise.

{{example:is-block-active}}

{{member:toggle-list}}

Active ou désactive une liste numérotée (`ol`) ou à puces (`ul`). Si vous sélectionnez un élément et ses sous-éléments, seul l’élément parent change de type de liste. La sous-liste conserve son type et son retrait.

[`TaskList`](/yurich/api/task-list/) · `editor.toggleList('task')` · `editor.isListActive('task')`

{{example:toggle-list}}

{{member:is-list-active}}

Vérifie si tous les blocs sélectionnés sont des éléments du type de liste indiqué. Si le parent et ses enfants sont sélectionnés ensemble, seul le type du parent compte.

{{example:is-list-active}}

{{member:set-block-style}}

Applique une propriété et une valeur autorisées par `blockStyles`.

{{example:set-block-style}}

{{member:get-block-style}}

Lit le style en ligne du premier bloc sélectionné ou renvoie `null` si la propriété est absente.

{{example:get-block-style}}

[État React](/yurich/features/react-state/)

[useToolbarButton](/yurich/api/use-editor/#use-toolbar-button) · [useEditorState](/yurich/api/use-editor/#use-editor-state) · [useIsActive](/yurich/api/use-editor/#use-is-active)
