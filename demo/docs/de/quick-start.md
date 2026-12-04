## Schnellstart {#quick-start}

Installiere Yurich in einer App mit React 18 oder neuer und rendere die Beispielkomponente.

```sh
npm install yurich
```

{{example:quick-start}}

Markiere Text und drücke `Cmd+B` unter macOS oder `Ctrl+B` unter Windows und Linux. [Fettdruck-Schaltfläche hinzufügen](/yurich/features/bold/).

## HTML absenden und Entwürfe wiederherstellen {#save-and-restore-html}

Lies beim Absenden eines Formulars den Editorinhalt mit `getHTML()`. Zum Weiterbearbeiten eines gespeicherten Entwurfs lädst du ihn mit `setHTML()` zurück in den Editor.

### HTML per Formular absenden {#submit-html}

Markiere **{{articleSelection}}** und klicke zuerst auf **{{articleBold}}**, dann auf **{{articleSubmit}}**. Unter **{{articleOutput}}** findest du `<strong>{{articleSelection}}</strong>` im HTML, das an `onSave` übergeben wird.

[Starte das eigenständige Artikelformular]({{articleExampleUrl}}), um Formatierung, HTML-Übermittlung und das Wiederherstellen eines Entwurfs auszuprobieren.

{{example:article}}

### Einen gespeicherten Entwurf weiterbearbeiten {#restore-a-draft}

Ändere den Entwurf und klicke auf **{{draftSave}}**. Prüfe den Inhalt unter **{{draftSavedHTML}}** und ändere den Text noch einmal. Mit **{{draftRestore}}** kehrst du zur zuletzt gespeicherten Fassung zurück. Mit **{{draftRemove}}** entfernst du die gespeicherte Fassung. Der Text im Editor bleibt erhalten.

{{example:persistence}}

- Lies das Dokument beim Speichern mit `getHTML()`. Dieses Beispiel speichert einen Entwurf im Browser. Derselbe Ablauf lässt sich mit einer API umsetzen.
- `initialValue` wird beim Erstellen des Editors gelesen. Nutze `setHTML`, wenn der Entwurf erst nach dem Mounten eintrifft oder das Dokument wechselt.
- Mit `{ history: false }` beginnt beim Wiederherstellen ein neuer Verlauf. Ohne die Option lässt sich das Ersetzen rückgängig machen.
- Auch identisches HTML kann beim Wiederherstellen `onChange` auslösen. Trenne Speichern und Laden, und schreibe im Änderungs-Callback nichts in den Editor zurück.
