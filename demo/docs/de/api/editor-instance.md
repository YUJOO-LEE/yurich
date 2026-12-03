# Lesen, ersetzen und rückgängig machen {#editor-instance}

{{example:api-document}}

`getHTML()` liefert HTML, `getJSON()` den Dokumentbaum. `setHTML` ersetzt das gesamte Dokument und legt standardmäßig einen Rückgängig-Schritt an. `{ history: false }` leert den Verlauf. Vor dem ersten Mounten legt der Aufruf den Startinhalt fest.

`history` verwaltet Rückgängig und Wiederholen. `subscribe` meldet Änderungen an Inhalt, Auswahl und Verlauf und liefert eine Abmeldefunktion. Vor dem ersten Mounten ist `el` gleich `null`.

[HTML senden oder wiederherstellen](/yurich/#save-and-restore-html) · [Bearbeitung und Verlauf](/yurich/features/history/)
