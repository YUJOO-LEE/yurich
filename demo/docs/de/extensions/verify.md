# Erweiterung überprüfen {#verify}

Teste den Befehl, das Speichern und Laden von HTML, die JSON-Ausgabe und Rückgängig, bevor du die Erweiterung in der App verwendest.

## Prüfschritte {#checks}

1. Markiere im [Beispiel für Inline-Formate](/yurich/extensions/mark/) **Yurich** und klicke auf **{{copy:highlight}}**. Prüfe, ob `<mark>Yurich</mark>` im HTML steht.
2. Speichere mit `getHTML()` und lade mit derselben Erweiterungsliste. Prüfe, ob Tags und Attribute erhalten bleiben.
3. Prüfe die JSON-Ausgabe und ob Rückgängig den vorherigen Inhalt wiederherstellt.
