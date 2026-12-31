# Tableau {#table}

`yurich/table` (v0.7+) · [Guide](/yurich/features/table/)

`import { Table } from 'yurich/table';`

{{member:insert-table}}

Par défaut, le tableau a deux lignes et deux colonnes. Utilisez des entiers positifs pour changer sa taille.

Avant d’appeler `insertTable` directement, placez le curseur dans l’éditeur en dehors d’un tableau. Avec `useToolbarButton(editor, 'insertTable')`, le premier clic sur le bouton donne le focus à l’éditeur.

{{example:grid}}

{{member:merge-cells}}

Fusionne une sélection rectangulaire ou une zone de taille donnée à partir de la cellule courante.
Le contenu est repris ligne par ligne à partir du coin supérieur gauche. Chaque cellule remplie commence sur une nouvelle ligne et conserve ses images et sa mise en forme. Les cellules vides n’ajoutent pas de ligne vide.

Sans taille explicite, sélectionnez au moins deux cellules. Utilisez `isActive('mergeCells')` pour vérifier si la sélection peut être fusionnée et `isActive('splitCell')` pour savoir si la cellule active peut être scindée.

Dans la barre d’outils, [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) active `mergeCells` et `splitCell` selon la sélection.

| Action | Résultat |
| --- | --- |
| `addRowBefore` / `addRowAfter` | Insère une ligne au-dessus ou au-dessous de la cellule courante. |
| `addColumnBefore` / `addColumnAfter` | Insère une colonne à gauche ou à droite. |
| `deleteRow` / `deleteColumn` / `deleteTable` | Supprime la ligne, la colonne ou le tableau. |
| `splitCell` | Scinde la cellule. Le contenu reste dans la cellule en haut à gauche. |
| `Tab` / `Shift+Tab` | Tab passe à la cellule suivante et Maj+Tab revient en arrière. Tab dans la dernière cellule ajoute une ligne. |

| Format | Résultat |
| --- | --- |
| HTML | `rowspan` / `colspan` |
| `<caption>` | `getJSON().content[0]` → `table` → `tableCaption` |
| JSON | `getJSON().content[0]` → `table` → `tableHead` / `tableBody` / `tableFoot` → `tableRow` → `tableHeader` / `tableCell` (`attrs.rowSpan`, `attrs.colSpan`) |
| Markdown | Enregistrez le HTML pour conserver les fusions. Markdown traite la première ligne comme en-tête et perd les fusions. |
