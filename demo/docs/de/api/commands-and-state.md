# Formatierung {#commands-and-state}

Befehle registrierter Erweiterungen ausführen und die Formatierung der Auswahl prüfen.

{{member:execute}}

Führt einen Befehl aus. Unbekannte Namen lösen einen Fehler aus. Das Beispiel benötigt `Bold` und `Heading`.

| Parameter | Typ | Beschreibung |
| --- | --- | --- |
| `command` | `string` | Name des Befehls. |
| `value?` | `unknown` | Wert für den Befehl. |

{{example:execute}}

[`Mention`](/yurich/api/suggestion/#insert-mention) (`yurich/suggestion` v0.6+) · `editor.execute('insertMention', { id: '42', label: '{{copy:person}}' })` → `@{{copy:person}}`

{{member:clear-formatting}}

Entfernt Inline-Formatierungen und Links aus der Auswahl. Text und Blockstruktur bleiben erhalten. Ein registrierter Befehl gleichen Namens hat Vorrang.

{{example:clear-formatting}}

{{member:is-active}}

Prüft, ob ein Befehl oder eine Erweiterung aktiv ist. Für React-Schaltflächen nutze [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button). Mit [`useIsActive`](/yurich/api/use-editor/#use-is-active) abonnierst du nur den aktiven Zustand.

{{example:is-active}}

{{member:toggle-mark}}

Entfernt die Formatierung, wenn die ganze Auswahl sie trägt, sonst setzt es sie. Am Cursor gilt dies für die nächste Eingabe.

{{example:toggle-mark}}

{{member:set-mark}}

Prüft Attribute und setzt oder ändert die Formatierung. Am Cursor wird `text` formatiert eingefügt.

{{example:set-mark}}

{{member:remove-mark}}

Entfernt die Formatierung der Auswahl oder die gesamte Formatierung dieses Typs um den Cursor.

{{example:remove-mark}}

{{member:is-mark-active}}

Prüft die Formatierung der gesamten Auswahl oder der Eingabeposition.

{{example:is-mark-active}}

{{member:set-block}}

Wandelt ausgewählte Blöcke in das registrierte Tag um. `p` steht für einen Absatz.

{{example:set-block}}

{{member:toggle-block}}

Sind alle Blöcke passend formatiert, werden sie zu Absätzen. Sonst gilt das angegebene Tag.

{{example:toggle-block}}

{{member:is-block-active}}

Prüft, ob alle ausgewählten Blöcke dem Tag entsprechen.

{{example:is-block-active}}

{{member:toggle-list}}

Schaltet eine nummerierte Liste (`ol`) oder Aufzählung (`ul`) um. Wenn du einen Eintrag und seine Unterpunkte zusammen auswählst, ändert sich nur der Listentyp des übergeordneten Eintrags. Die Unterliste behält ihren Typ und ihre Einrückung.

[`TaskList`](/yurich/api/task-list/) · `editor.toggleList('task')` · `editor.isListActive('task')`

{{example:toggle-list}}

{{member:is-list-active}}

Prüft, ob alle ausgewählten Blöcke Einträge des Listentyps sind. Bei gemeinsamer Auswahl zählt nur der Listentyp des übergeordneten Punkts.

{{example:is-list-active}}

{{member:set-block-style}}

Setzt eine durch `blockStyles` erlaubte Eigenschaft mit ihrem Wert.

{{example:set-block-style}}

{{member:get-block-style}}

Liest den Inline-Stil des ersten ausgewählten Blocks. Ohne Wert ist das Ergebnis `null`.

{{example:get-block-style}}

[React-Zustand anbinden](/yurich/features/react-state/)

[useToolbarButton](/yurich/api/use-editor/#use-toolbar-button) · [useEditorState](/yurich/api/use-editor/#use-editor-state) · [useIsActive](/yurich/api/use-editor/#use-is-active)
