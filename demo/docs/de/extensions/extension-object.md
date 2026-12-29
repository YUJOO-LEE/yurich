# Erweiterung definieren {#extension-object}

Verwende ein `Extension`-Objekt, wenn du Attribute, mehrere Befehle oder einen eigenen aktiven Zustand brauchst. Dieses Beispiel speichert eine numerische Kennung an einem `<cite>`-Element.

Markiere **{{copy:citationTitle}}** und klicke auf **{{copy:citation}}**. Die HTML-Ausgabe enthält `<cite data-id="42">{{copy:citationTitle}}</cite>`. Ein weiterer Klick entfernt die Formatierung und behält den Titel bei.

{{example:citation}}

Füge `Citation` zur Erweiterungsliste hinzu. Markiere Text, rufe `editor.execute('setCitation', '42')` auf und prüfe das Ergebnis mit `editor.getHTML()`. `useIsActive(editor, 'citation')` hält die Werkzeugleiste aktuell.

[Erweiterung überprüfen](/yurich/extensions/verify/)
