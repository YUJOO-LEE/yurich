# Bilder {#image}

`yurich/image` · [Anleitung](/yurich/features/image/) · Mit `Image` allein bleiben die Dateien bei allen drei Eingabearten auf dem Gerät. HTML und JSON enthalten keine lokalen Vorschauen.

{{member:image-configure}}

Registriere `Image` für lokale Vorschauen oder `image` aus dem Beispiel für Uploads. `src` benötigt eine absolute HTTP(S)-URL ohne Zugangsdaten.

| Option | Typ | Beschreibung |
| --- | --- | --- |
| `resize?` | `boolean` | `true` · `Image.configure({ resize: false })` blendet die Ziehpunkte aus. Mit `updateImage` kannst du die Größe weiterhin ändern. |
| `allowSource?` | `(url: URL) => boolean` | Begrenze die Quellen mit `allowSource`. |
| `upload?` | `(files: File[], signal: AbortSignal) => Promise<(string \| ImageAttributes)[]>` | Gib für jede Datei eine URL oder ein Objekt in Eingabereihenfolge zurück, auch bei nur einer Datei. |
| `autoUpload?` | `boolean` | Mit `upload` standardmäßig `true`. Für den Upload beim Absenden auf `false` setzen. |
| `onError?` | `(error: unknown, file: File) => void` | Meldet Fehler pro Datei. |

{{example:image-configure}}

{{member:image-commands}}

| Befehl | Wert | Beschreibung |
| --- | --- | --- |
| `pickImage` | — | Dateien auswählen |
| `uploadImage` | `File \| File[] \| FileList` | Lokale Dateien hinzufügen |
| `insertImage` | `ImageAttributes` | Per URL einfügen |
| `updateImage` | `ImageUpdate` | Ausgewähltes Bild bearbeiten |
| `removeImage` | — | Ausgewähltes Bild entfernen |

Mit [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) sind `updateImage` und `removeImage` nur bei ausgewähltem Bild verfügbar.

Größen sind positive ganze Pixelwerte. `updateImage` behält ausgelassene Felder bei, `null` setzt eine Größe auf automatisch. `removeImage` entfernt das Bild nur im Dokument.

{{example:image-commands}}

{{member:upload-pending}}

Mit `autoUpload: false` rufst du beim Speichern `Image.uploadPending(editor)` auf. `upload(files, signal)` erhält alle übrigen Dateien auf einmal. Entfernte Fotos und Bilder mit URL werden übersprungen. Wartet auch auf laufende Uploads. Bei Fehlern den Entwurf offen lassen und vor dem Speichern erneut versuchen.

{{example:upload-pending}}

Übergib `signal` an `fetch`. Wenn du die letzte Kopie eines Fotos löschst, wird die gesamte Anfrage abgebrochen. Du kannst die übrigen Fotos erneut hochladen.

[Image](/yurich/features/image/) · [getHTML()](/yurich/api/editor-instance/#get-html)
