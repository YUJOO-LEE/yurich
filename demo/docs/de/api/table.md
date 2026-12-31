# Tabelle {#table}

`yurich/table` (v0.7+) · [Anleitung](/yurich/features/table/)

`import { Table } from 'yurich/table';`

{{member:insert-table}}

Standardmäßig entsteht eine Tabelle mit zwei Zeilen und zwei Spalten. Positive ganze Zahlen legen die Größe fest.

Setzen Sie den Cursor vor dem direkten Aufruf von `insertTable` im Editor außerhalb einer Tabelle. Mit `useToolbarButton(editor, 'insertTable')` erhält der Editor schon beim ersten Klick auf die Schaltfläche den Fokus.

{{example:grid}}

{{member:merge-cells}}

Eine rechteckige Auswahl verbinden oder die Größe ab der aktuellen Zelle angeben.
Die Inhalte werden von links oben aus zeilenweise übernommen. Jede gefüllte Zelle beginnt in einer neuen Zeile. Formatierungen und Bilder bleiben erhalten. Leere Zellen erzeugen keine Leerzeilen.

Ohne Größenangabe mindestens zwei Zellen auswählen. `isActive('mergeCells')` prüft, ob sich die Auswahl verbinden lässt. `isActive('splitCell')` prüft, ob sich die aktuelle Zelle teilen lässt.

Für die Werkzeugleiste prüft [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) anhand der Auswahl, ob `mergeCells` und `splitCell` verfügbar sind.

| Aktion | Ergebnis |
| --- | --- |
| `addRowBefore` / `addRowAfter` | Eine Zeile über oder unter der aktuellen Zelle einfügen. |
| `addColumnBefore` / `addColumnAfter` | Eine Spalte links oder rechts einfügen. |
| `deleteRow` / `deleteColumn` / `deleteTable` | Die aktuelle Zeile, Spalte oder Tabelle löschen. |
| `splitCell` | Die Zelle teilen. Der Inhalt bleibt links oben. |
| `Tab` / `Shift+Tab` | Tab geht zur nächsten Zelle, Umschalt+Tab zurück. In der letzten Zelle fügt Tab eine Zeile hinzu. |

| Format | Ergebnis |
| --- | --- |
| HTML | `rowspan` / `colspan` |
| `<caption>` | `getJSON().content[0]` → `table` → `tableCaption` |
| JSON | `getJSON().content[0]` → `table` → `tableHead` / `tableBody` / `tableFoot` → `tableRow` → `tableHeader` / `tableCell` (`attrs.rowSpan`, `attrs.colSpan`) |
| Markdown | HTML erhält verbundene Zellen. Markdown verwendet die erste Zeile als Kopfzeile und speichert keine Zellverbindungen. |
