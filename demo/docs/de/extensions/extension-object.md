# Erweiterung definieren {#extension-object}

Verwende ein `Extension`-Objekt, wenn du Attribute, mehrere Befehle oder einen eigenen aktiven Zustand brauchst. Dieses Beispiel speichert eine numerische Kennung an einem `<cite>`-Element.

Markiere **{{copy:citationTitle}}** und klicke auf **{{copy:citation}}**. Die HTML-Ausgabe enthält `<cite data-id="42">{{copy:citationTitle}}</cite>`. Ein weiterer Klick entfernt die Formatierung und behält den Titel bei.

{{example:citation}}

Das dritte Argument von [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) steuert den Zustand der Schaltfläche. Eine Textauswahl aktiviert sie. Innerhalb eines Werktitels genügt der Cursor, um die Schaltfläche als gedrückt anzuzeigen und die Formatierung entfernen zu können.

[Erweiterung überprüfen](/yurich/extensions/verify/)
