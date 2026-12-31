# Über Yurich {#overview}

Yurich ist ein Rich-Text-Editor für Artikel, Kommentare und Formulare in React. Wähle die Formate, baue die Werkzeugleiste in deiner App und speichere den Inhalt als HTML.

## Eine Werkzeugleiste für deine Oberfläche bauen {#highlights}

Führe in einer App mit React 18 oder neuer `npm install yurich` aus. Yurich verwendet die bereits installierten Pakete `react` und `react-dom`. Zusätzliche Laufzeitbibliotheken kommen nicht hinzu.

Für Kommentare genügen oft `Bold` und `Link` mit eigenen Schaltflächen. Bedienelemente und Stile legt die App fest. [Fettdruck ausprobieren](/yurich/features/bold/)

## Was passiert mit dem bearbeiteten Text? {#core}

### Das bearbeitete HTML speichern

Der Browser bearbeitet das HTML im Element mit `contentEditable` direkt. Yurich liest die Auswahl mit der Selection API und wendet das Format an. Dieses HTML ist das Dokument. `getHTML()` liest es beim Absenden des Formulars. Formatierungsbefehle ändern den DOM direkt, ohne `document.execCommand` aufzurufen. [HTML aus einem Formular speichern](/yurich/#submit-html)

### Formate beim Einfügen auswählen

Aktive Erweiterungen legen das erlaubte HTML fest. Mit `Bold` wird eine eingefügte Überschrift zum Absatz, Fettdruck bleibt erhalten. Dieselben Regeln gelten beim Laden von Entwürfen und beim bereinigten HTML-Export. [Formatierten Text einfügen](/yurich/features/clipboard/)

### Tastatur und Texteingabe unterstützen

Der Editor bietet ein zugängliches mehrzeiliges Textfeld und Tastenkürzel der Erweiterungen. Benenne das Feld mit `ariaLabel`. Der Hook für die Werkzeugleiste setzt `aria-pressed` für Umschaltflächen. Während der IME-Komposition wartet Yurich mit der Bereinigung. [IME-Verhalten ansehen](/yurich/features/ime/)

## Was die Schaltfläche für Fettdruck tut {#architecture}

Mit `Bold` registrierst du den Befehl `toggleBold` und erlaubst das Tag `<strong>` im Dokument.

1. **React-App** Die Werkzeugleiste ruft `toggleBold` auf.
2. **Yurich-Kern** Der Befehl liest die Auswahl und wendet die Formatierung an.
3. **Bearbeitbares DOM** Der ausgewählte Text wird von `<strong>` umschlossen.

| Vorher | Nachher |
| --- | --- |
| `<p>Hallo Yurich</p>` | `<p>Hallo <strong>Yurich</strong></p>` |

Yurich erfasst die Änderung und die Auswahl im Bearbeitungsverlauf. Mit `useToolbarButton` kann die Werkzeugleiste prüfen, ob der ausgewählte Text fett formatiert ist.

## Beispiele für den Einsatz {#design}

### Artikelformular

Registriere `Bold` und `Link` für den Artikeltext. Lies beim Absenden den Inhalt mit `getHTML()` und schicke ihn mit den anderen Feldern an die API. [Formular ausprobieren](/yurich/#submit-html).

### Hinweiskasten in einem Redaktionstool

Registriere mit `block()` einen `aside`-Block und verknüpfe den Befehl mit einer Schaltfläche. Der Kasten bleibt beim Speichern und erneuten Öffnen erhalten. [Eigene Erweiterung erstellen](/yurich/extensions/block/).

## Einsatzbereiche {#fit}

Yurich passt zu Formularen, Kommentaren und Redaktionstools mit eigener Oberfläche. Zum Bearbeiten braucht der Editor ein eingebundenes DOM. Speicherung und Synchronisierung übernimmt die App.

[API-Referenz](/yurich/api/)
