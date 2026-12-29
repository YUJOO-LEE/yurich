# Editor {#editor-instance}

Mit der Instanz aus `useEditor()` lässt sich der Bearbeitungsmodus wechseln und das Dokument lesen oder ersetzen.

{{member:is-editable}}

Bei aktivierter Bearbeitung ist der Wert `true`. Für reaktive Schaltflächen eignet sich [useEditorState](/yurich/api/use-editor/#use-editor-state).

{{example:is-editable}}

{{member:set-editable}}

`false` sperrt Eingabe, Einfügen, Befehle und Änderungen am Verlauf. Auswählen, Kopieren und Laden bleiben möglich. Der Verlauf bleibt erhalten.

Wenn du auch `readOnly` an `useEditor` übergibst, bleibt der mit `setEditable()` gesetzte Modus beim erneuten Rendern erhalten, bis sich der Wert von `readOnly` ändert.

{{example:set-editable}}

{{member:el}}

Das DOM-Element des Eingabefelds. Vor dem ersten Einhängen ist der Wert `null`.

{{example:el}}

{{member:extensions}}

Liste der registrierten Erweiterungen mit ihrem jeweiligen `name`.

{{example:extensions}}

{{member:get-html}}

Liest das Dokument als HTML. Standardmäßig filtert das Schema Tags und Attribute.

{{example:get-html}}

{{member:set-html}}

Ersetzt das Dokument. Vor dem ersten Einhängen legt der Aufruf den Anfangsinhalt fest.

| Parameter | Typ | Beschreibung |
| --- | --- | --- |
| `html` | `string` | HTML des neuen Dokuments. |
| `options.history?` | `boolean` | Der Standardwert `true` fügt einen Schritt zum Rückgängigmachen hinzu. `false` löscht den Verlauf. |

{{example:set-html}}

{{member:get-json}}

Gibt den Dokumentbaum zurück. Die obersten Blöcke stehen in `doc.content`. Das Ergebnis nur lesen.

{{example:get-json}}

[DocumentJSON, NodeJSON, MarkJSON](/yurich/api/serializers/#document-json)

{{member:get-markdown}}

Für den Markdown-Export `Markdown` aus `yurich/markdown` in `useEditor` registrieren.

{{example:get-markdown}}

{{member:set-markdown}}

Ersetzt das Dokument bei aktiviertem `Markdown`. Im Beispiel sorgt `Bold` für den Fettdruck.

| Parameter | Typ | Beschreibung |
| --- | --- | --- |
| `source` | `string` | Markdown des neuen Dokuments. |
| `options.history?` | `boolean` | Der Standardwert `true` fügt einen Schritt zum Rückgängigmachen hinzu. `false` löscht den Verlauf. |

{{example:set-markdown}}

[HTML senden oder wiederherstellen](/yurich/#save-and-restore-html) · [Bearbeitung und Verlauf](/yurich/features/history/)

{{member:set-options}}

Aktualisiert die übergebenen Optionen. Ersetze das Dokument mit `setHTML()`. Setze `initialValue` und `historyLimit` beim Erstellen des Editors.

{{example:set-options}}

[EditorOptions](/yurich/api/use-editor/#use-editor-hook)

{{member:mount}}

In React übernehmen `EditorContent` und `useEditor` diese Aufrufe. Nur bei einem eigenen Host direkt aufrufen. Fügt das Eingabefeld in `host` ein.

{{member:unmount}}

Entfernt das Feld und bewahrt Inhalt und Verlauf für das erneute Einbinden auf.

{{member:destroy}}

Bricht ausstehende Benachrichtigungen ab und gibt Upload-Ressourcen frei. `useEditor` übernimmt dies beim Aufräumen.
