# Auswahl {#selection}

Die Auswahl vor dem Öffnen eines Dialogs speichern und danach an derselben Stelle weiterarbeiten.

{{member:get-selection}}

Speichert Cursor oder Auswahl. Das Originalobjekt an `restoreSelection()` übergeben.

| Rückgabewert | Beschreibung |
| --- | --- |
| `EditorSelection` | Aktuelle Auswahl. Bei einem Cursor ist `collapsed` gleich `true`. |
| `null` | Auswahl außerhalb des Editors oder laufende IME-Eingabe. |

{{example:get-selection}}

{{member:restore-selection}}

Stellt Fokus und Auswahlrichtung wieder her. Bei Erfolg ergibt sich `true`, nach Dokumentänderungen oder während der IME-Eingabe `false`.

| Parameter | Typ | Beschreibung |
| --- | --- | --- |
| `saved` | `EditorSelection \| null` | Originalobjekt aus `getSelection()` dieses Editors. Bei `null` entfällt die Wiederherstellung. |

{{example:restore-selection}}

{{member:get-selected-text}}

Liest markierten Text mit Zeilenumbrüchen zwischen Absätzen. Ohne Markierung ist die Zeichenfolge leer.

{{example:get-selected-text}}

{{member:get-selection-rect}}

Liefert Position und Größe relativ zum Viewport oder `null` ohne Bereich. Ein Cursor kann ein leeres Rechteck haben.

{{example:get-selection-rect}}

{{member:focus}}

Setzt den Fokus auf das eingebundene Eingabefeld.

{{example:focus}}

[replaceSelection](/yurich/api/content/#replace-selection)
