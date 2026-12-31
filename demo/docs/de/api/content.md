# Inhalt {#content}

Text am Cursor einfügen oder eine Auswahl ersetzen. Schreibschutz und laufende IME-Eingaben sperren Änderungen.

{{member:insert-text}}

Fügt Klartext mit Zeilenumbrüchen ein. HTML-Tags bleiben Text.

{{example:insert-text}}

{{member:insert-html}}

Filtert HTML wie beim Einfügen aus der Zwischenablage. Das Beispiel benötigt `Bold`.

{{example:insert-html}}

{{member:replace-selection}}

Ersetzt nur eine Auswahl. Eine leere Zeichenfolge löscht sie. Ohne Markierung bleibt der Inhalt erhalten.

| Parameter | Typ | Beschreibung |
| --- | --- | --- |
| `text` | `string` | Klartext für die Auswahl. |

{{example:replace-selection}}

{{member:get-text}}

Liest Klartext mit Umbrüchen zwischen Blöcken und bei `<br>`.

{{example:get-text}}

{{member:get-character-count}}

`getCharacterCount()` und `maxLength` zählen gleich. `👍🏽`, `👨‍👩‍👧‍👦` und ein Zeilenumbruch zählen jeweils als ein Zeichen.

{{example:get-character-count}}

{{member:get-word-count}}

Zählt Wortsegmente von `Intl.Segmenter`, die Buchstaben oder Ziffern enthalten.

{{example:get-word-count}}

{{member:is-empty}}

Ohne Text, Bilder, Tabellen oder Aufgaben ist der Wert `true`. Leerzeilen zählen nicht, Leerzeichen schon.

{{example:is-empty}}

{{member:clear-content}}

Leert das Dokument. Einmaliges Rückgängigmachen stellt den Inhalt wieder her.

{{example:clear-content}}

{{member:change}}

Führt eine DOM-Änderung aus, normalisiert das Dokument und erfasst die Änderung im Verlauf.

{{example:change}}

[getHTML](/yurich/api/editor-instance/#get-html) · [setHTML](/yurich/api/editor-instance/#set-html) · [getJSON](/yurich/api/editor-instance/#get-json)
