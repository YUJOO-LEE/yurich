# Erweiterung definieren {#extension-object}

Verwende ein `Extension`-Objekt, wenn du Attribute, mehrere Befehle oder einen eigenen aktiven Zustand brauchst. Dieses Beispiel speichert eine numerische Kennung an einem `<cite>`-Element.

Markiere **@Ada** und klicke auf **{{copy:mention}}**. Die HTML-Ausgabe enthält `<cite data-id="42">@Ada</cite>`.

{{example:mention}}

Füge `Mention` zur Erweiterungsliste hinzu. Markiere Text, rufe `editor.execute('setMention', '42')` auf und prüfe das Ergebnis mit `editor.getHTML()`. `useIsActive(editor, 'mention')` hält die Werkzeugleiste aktuell.

[Erweiterung überprüfen](/yurich/extensions/verify/)
