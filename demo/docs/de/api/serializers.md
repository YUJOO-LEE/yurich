# Serialisierung {#serializers}

Das Schema der Erweiterungen auf HTML-Elemente außerhalb des Editors anwenden.

{{member:to-html}}

Liefert bereinigtes inneres HTML. `Bold` wandelt `<b>` in `<strong>` um.

{{example:to-html}}

{{member:to-json}}

Liefert den Dokumentbaum mit den obersten Blöcken in `doc.content`. Das Ergebnis nur lesen.

{{example:to-json}}

{{member:document-json}}

Mit `Bold` enthält der Textknoten im ersten Absatz von `<p><strong>Yurich</strong></p>` die Markierung `bold`.

{{example:document-json}}

[HTML- und JSON-Ausgabe](/yurich/features/html-and-json/) · [Erweiterungsfelder](/yurich/extensions/reference/)
