# Fettdruck {#bold}

Füge `Bold` zu `extensions` hinzu und verbinde die Schaltfläche mit `useToolbarButton(editor, 'toggleBold')`. Der Hook behält die Auswahl bei und aktualisiert den gedrückten Zustand.

1. Markiere „Yurich“ und klicke auf **{{copy:bold}}**. Das HTML enthält `<strong>Yurich</strong>`.
2. Ein weiterer Klick entfernt die Formatierung.

| Situation | Verhalten |
| --- | --- |
| Tastenkürzel | Setze den Cursor in den Text, drücke `Mod+B` und schreibe weiter. Neu eingegebener Text wird fett. Drücke `Mod+B` erneut, um ohne Fettdruck weiterzuschreiben. |
| Teilweise fett | Teilweise fett formatierte Auswahlen werden vollständig fett. |
| Autoformatierung | Gib `**Yurich**` ein, um `Yurich` fett zu schreiben. Mache den letzten Schritt rückgängig, um die Sternchen wiederherzustellen. |

# Kursivschrift {#italic}

Aktiviere `Italic` und verbinde die Schaltfläche mit `useToolbarButton(editor, 'toggleItalic')`.

1. Markiere „Yurich“ und klicke auf **{{copy:italic}}**. Das Ergebnis enthält `<em>Yurich</em>`.
2. Klicke erneut auf dieselbe Schaltfläche, um die Formatierung zu entfernen.

| Situation | Verhalten |
| --- | --- |
| Tastenkürzel | Drücke `Mod+I` am Cursor, um kursiv weiterzuschreiben. Erneutes Drücken schaltet die Kursivschrift für neue Eingaben aus. |
| HTML | Eingelesenes `<i>` wird zu `<em>` normalisiert. |

# Unterstreichung {#underline}

Aktiviere `Underline` und rufe `toggleUnderline` über den Button auf.

1. Markiere „Yurich“ und klicke auf **{{copy:underline}}**. Das Ergebnis enthält `<u>Yurich</u>`.
2. Wiederhole den Klick zum Entfernen.

| Situation | Verhalten |
| --- | --- |
| Am Cursor | Schalte das Format am Cursor ein, damit es für neu eingegebenen Text gilt. |
| Tastenkürzel | Das Tastenkürzel ist `Mod+U`. |
| `Link` | Für einen anklickbaren Verweis verwende `Link`. |

# Durchstreichung {#strikethrough}

Aktiviere `Strikethrough` und verwende `toggleStrikethrough` für ausgewählten Text.

1. Markiere „Yurich“ und klicke auf **{{copy:strike}}**. Die Ausgabe enthält `<s>Yurich</s>`, und der Text bleibt erhalten.
2. Klicke erneut auf dieselbe Schaltfläche, um die Formatierung zu entfernen.

| Situation | Verhalten |
| --- | --- |
| Am Cursor | Schalte das Format am Cursor ein, damit es für neu eingegebenen Text gilt. |
| Tastenkürzel | Das Tastenkürzel ist `Mod+Shift+S`. |
| HTML | Eingelesenes `<del>` wird zu `<s>`. |

# Inline-Code {#code}

Aktiviere `Code` und verwende `toggleCode` für kurze Codefragmente im Absatz.

1. Markiere „fetch()“ und klicke auf **{{copy:inlineCode}}**. Du erhältst `<code>fetch()</code>`.
2. Klicke erneut auf dieselbe Schaltfläche, um die Formatierung zu entfernen.

| Situation | Verhalten |
| --- | --- |
| Am Cursor | Schalte das Format am Cursor ein, damit es für neu eingegebenen Text gilt. |
| Mehrere Zeilen | Verwende einen [Codeblock](/yurich/de/features/code-block/) für mehrere Zeilen mit erhaltenen Umbrüchen. |

# Link {#link}

Aktiviere `Link` und rufe `editor.execute('setLink', { href })` auf. Das Beispiel bewahrt die Auswahl beim Eingeben der URL.

1. Wähle „{{copy:demoLink}}“, klicke auf **{{copy:addLink}}** und gib `https://example.com` ein.
2. Im Link kannst du **{{copy:removeLink}}** verwenden.

| Situation | Verhalten |
| --- | --- |
| URL | Erlaubt sind `http://`, `https://` und `mailto:`. |
| Ohne Auswahl | Ohne Auswahl wird die URL als Linktext eingefügt. |
| Automatische Links | Mit `Link` wird eine URL nach einem Leerzeichen, der Eingabetaste oder beim Einfügen zum Link. |
| Über Text einfügen | Füge eine URL über einer Auswahl ein, um den ausgewählten Text zu verlinken. |

# Bild {#image}

Registriere `Image` aus `yurich/image` und verbinde die Dateiauswahl mit `useToolbarButton(editor, 'pickImage')`. Die Fotos erscheinen an der ursprünglichen Cursorposition. Für ein Bild mit URL übergib die URL und den Alternativtext an `insertImage`.

1. Setze den Cursor vor „Yurich“ und klicke auf **{{copy:insertImage}}**.
2. Wähle das Logo aus und ziehe mit der Maus oder dem Finger an einer Ecke. Das Seitenverhältnis bleibt erhalten.
3. Mit **{{copy:resizeImage}}** stellst du die Breite auf 48 Pixel ein. Entferne das Logo mit **{{copy:removeImage}}**.
4. Klicke auf **{{copy:chooseImages}}**, füge einen Screenshot ein oder ziehe ein Foto in den Editor. Die Vorschau erscheint nur im Editor.

| Situation | Verhalten |
| --- | --- |
| Lokale Vorschau | Mit `Image` allein bleiben die Dateien bei allen drei Eingabearten auf dem Gerät. HTML und JSON enthalten keine lokalen Vorschauen. |
| Eigene Auswahl | Übergib die `FileList` direkt mit `editor.execute('uploadImage', input.files)`. Auch `File` und `File[]` sind möglich. |
| Sofort hochladen | Mit `Image.configure({ upload })` erhält `upload(files, signal)` alle zusammen ausgewählten, eingefügten oder abgelegten Dateien in einem Aufruf. Gib ein Array von URLs in Dateireihenfolge zurück, auch bei nur einem Bild. |
| Manuell hochladen | Mit `autoUpload: false` rufst du beim Speichern `Image.uploadPending(editor)` auf. `upload(files, signal)` erhält alle übrigen Dateien auf einmal. Entfernte Fotos und Bilder mit URL werden übersprungen. |
| Dokument speichern | Speichere `editor.getHTML()` erst nach erfolgreichem `await Image.uploadPending(editor)`. Speichere HTML, um die Größe zu erhalten. |
| Abbrechen | Übergib `signal` an `fetch`. Wenn du die letzte Kopie eines Fotos löschst, wird die gesamte Anfrage abgebrochen. Du kannst die übrigen Fotos erneut hochladen. |
| Erlaubte Quellen | Begrenze die Quellen mit `allowSource`. |
| Bildgröße | `Image.configure({ resize: false })` blendet die Ziehpunkte aus. Mit `updateImage` kannst du die Größe weiterhin ändern. |
| Zeichenanzahl | Bilder und Alternativtexte zählen nicht zum Zeichenlimit. Zeichen und Wörter vor und nach einem Bild werden getrennt gezählt. |

# Überschrift {#heading}

Aktiviere `Heading` und übergib `setHeading` eine Zahl von 1 bis 6.

1. Klicke im Absatz „{{copy:headingSample}}“ auf **{{copy:headingTwo}}**. Es entsteht `{{copy:headingResult}}`.
2. **{{copy:paragraph}}** wandelt die Überschrift zurück.

| Situation | Verhalten |
| --- | --- |
| Autoformatierung | Tippe am Absatzanfang `#` oder `##` und drücke die Leertaste für eine Überschrift der Ebene 1 oder 2. |
| Mehrere Blöcke | Der Befehl gilt für alle ausgewählten Blöcke. |
| Listeneintrag | Als Überschrift verlässt ein reiner Texteintrag die Liste. Enthält der Eintrag einen Absatz, eine Unterliste oder eine Tabelle, bleibt er in der Liste. Nur der ausgewählte Textblock ändert sich. |

# Nummerierte Liste {#ordered-list}

Aktiviere `OrderedList` und verwende `toggleOrderedList` für eine Abfolge von Schritten.

1. Wähle beide Absätze und klicke auf **{{copy:ordered}}**. Die Ausgabe ist ein `<ol>` mit zwei `<li>`-Elementen.
2. Wähle beide Einträge aus und klicke erneut auf dieselbe Schaltfläche, um die Absätze wiederherzustellen.

| Situation | Verhalten |
| --- | --- |
| Autoformatierung | Tippe am Absatzanfang `1.` und drücke die Leertaste, um eine nummerierte Liste zu beginnen. |
| Listeneintrag | Mit dem Cursor in einem Eintrag betrifft der Befehl diesen Eintrag. |
| Mittlerer Eintrag | Das Entfernen eines mittleren Eintrags kann die Liste teilen. |
| Unterlisten | Wenn du einen Eintrag und seine Unterpunkte zusammen auswählst, ändert sich nur der Listentyp des übergeordneten Eintrags. Die Unterliste behält ihren Typ und ihre Einrückung. |

# Aufzählung {#unordered-list}

Aktiviere `UnorderedList` und verbinde die Schaltfläche mit `toggleUnorderedList`.

1. Wähle „{{copy:unorderedFirst}}“ und „{{copy:unorderedSecond}}“ und klicke auf **{{copy:unordered}}**. Das HTML enthält ein `<ul>` mit zwei `<li>`-Elementen.
2. Wähle beide Einträge aus und klicke erneut auf dieselbe Schaltfläche, um die Absätze wiederherzustellen.

| Situation | Verhalten |
| --- | --- |
| Autoformatierung | Tippe am Absatzanfang `-` und drücke die Leertaste, um eine Aufzählung zu beginnen. |
| Listentyp ändern | Ist auch `OrderedList` aktiviert, kannst du den Listentyp ausgewählter Einträge wechseln. |
| Unterlisten | Wenn du einen Eintrag und seine Unterpunkte zusammen auswählst, ändert sich nur der Listentyp des übergeordneten Eintrags. Die Unterliste behält ihren Typ und ihre Einrückung. |

# Checkliste {#task-list}

`useEditor({ extensions: [TaskList] })`

1. **{{copy:buy}}** abhaken. Nur die erste Aufgabe ist erledigt.
2. Am Ende von **{{copy:wash}}** Enter drücken. Eine neue offene Aufgabe erscheint.
3. Im leeren Eintrag erneut Enter drücken, um zum Absatz zurückzukehren.

| Aktion | Ergebnis |
| --- | --- |
| Tastatur | `Mod+Enter` Den Status der aktuellen Aufgabe per Befehl, Tastatur oder Kontrollkästchen wechseln. |
| `[ ]` / `[x]` | Am Zeilenanfang erzeugt `[ ]` oder `[x]` mit anschließendem Leerzeichen eine offene oder erledigte Aufgabe. |
| Markdown | `- [ ] {{copy:buy}}` → `- [x] {{copy:buy}}` |
| Nummerierte Aufgaben | `TaskList` allein erhält die Nummer und das Häkchen in `1. [x] {{copy:buy}}`. |

# Tabelle {#table}

Registriere `Table` und verbinde die Schaltfläche über `useToolbarButton(editor, 'mergeCells')`. Sie ist verfügbar, sobald du mindestens zwei Zellen als Rechteck auswählst.

1. Von **{{copy:apple}}** bis **{{copy:grapes}}** ziehen, um beide Zellen auszuwählen. Auf **{{copy:mergeCells}}** klicken. Die Namen stehen jetzt untereinander in einer Zelle.
2. **{{copy:splitCell}}** wählen. Die erste Zeile enthält wieder zwei Zellen.
3. **{{copy:addRow}}** und **{{copy:addColumn}}** wählen. Die Tabelle hat drei Zeilen und drei Spalten.

| Aktion | Ergebnis |
| --- | --- |
| Tastatur | Tab geht zur nächsten Zelle, Umschalt+Tab zurück. In der letzten Zelle fügt Tab eine Zeile hinzu. |
| Auswahl löschen | Wenn du einen Teil der Tabelle und Text in einem Absatz außerhalb der Tabelle durch Ziehen markierst und löschst, bleibt die Zellstruktur erhalten. Nur der markierte Text wird gelöscht. Das gilt nicht für eine Auswahl, die die ganze Tabelle umfasst. |
| Speichern | HTML erhält verbundene Zellen. Markdown verwendet die erste Zeile als Kopfzeile und speichert keine Zellverbindungen. |
| HTML | `rowspan` / `colspan` |

# Syntaxhervorhebung {#code-highlight}

Für die Syntaxhervorhebung reicht `CodeHighlight`. Die Erweiterung enthält auch [Codeblöcke](/yurich/features/code-block/).

1. Klicke auf **TypeScript**. Der Absatz wird zu einem TypeScript-Codeblock.
2. Im Editor erscheinen `const`, `string` und `"{{copy:apple}}"` in unterschiedlichen Farben.
3. Klicke auf **{{copy:codeBlock}}**. Derselbe Text erscheint wieder als normaler Absatz.

| Aktion | Ergebnis |
| --- | --- |
| Sprachwahl | `setCodeLanguage` macht aus den ausgewählten Absätzen Codeblöcke und legt die Sprache fest. Der Text bleibt unverändert. |
| Sprache | Ohne Angabe gilt JavaScript. Unbekannte Sprachen bleiben ohne Farben. |
| HTML | Die Farben erscheinen nur im Editor. Das HTML enthält die Sprache ohne zusätzliche Farbtags. |
| CSS | Ohne CSS Custom Highlight bleibt der Code ohne Farben bearbeitbar. |

# Zitatblock {#blockquote}

Aktiviere `Blockquote` und verknüpfe die Schaltfläche mit `toggleBlockquote`.

1. Setze den Cursor in den Absatz und klicke auf **{{copy:quote}}**. Die Ausgabe lautet `{{copy:quoteResult}}`.
2. Klicke erneut auf dieselbe Schaltfläche, um die Formatierung zu entfernen.

| Situation | Verhalten |
| --- | --- |
| Autoformatierung | Tippe am Absatzanfang `>` und drücke die Leertaste, um ein Blockzitat zu erstellen. |
| Darstellung | Gestalte das Zitat in deiner Anwendung. |
| Listeneintrag | Als Zitat verlässt ein reiner Texteintrag die Liste. Enthält der Eintrag einen Absatz, eine Unterliste oder eine Tabelle, bleibt er in der Liste. Nur der ausgewählte Textblock ändert sich. |

# Codeblock {#code-block}

Aktiviere `CodeBlock` und verwende `toggleCodeBlock` für einen separaten `<pre>`-Block.

1. Klicke im Beispielabsatz auf **{{copy:codeBlock}}**. Die Ausgabe lautet `{{copy:codeBlockResult}}`.
2. Füge zwei Zeilen Klartext in den Block ein. Der Zeilenumbruch bleibt erhalten.

| Situation | Verhalten |
| --- | --- |
| Hervorhebung | Für farbigen Code mit gespeicherter Sprache reicht [`CodeHighlight`](/yurich/features/code-highlight/). |
| Klartext | Einfügen von Text behält Zeilenumbrüche bei. |

# Textausrichtung {#text-align}

Aktiviere `TextAlign` und verbinde die Schaltflächen für links, zentriert, rechts und Blocksatz.

1. Klicke im Beispiel auf **{{copy:center}}**.
2. Klicke auf **{{copy:left}}**, um den Text wieder links auszurichten.

| Situation | Verhalten |
| --- | --- |
| HTML / JSON | HTML hat `style="text-align: center"`, JSON enthält unter `attrs.textAlign` den Wert `"center"`. |
| Mehrere Blöcke | Der Befehl gilt für alle ausgewählten Blöcke. |
| Erneut öffnen | Aktiviere `TextAlign` auch beim erneuten Laden. |

# Rückgängig und Wiederholen {#history}

Der Verlauf ist eingebaut. Nutze `useCanUndo` und `useCanRedo` für die Zustände der Schaltflächen.

1. Gib am Satzende `!` ein.
2. Klicke auf **{{copy:undo}}**. Das `!` verschwindet.
3. Mit **{{copy:redo}}** erscheint es wieder.

| Situation | Verhalten |
| --- | --- |
| `Mod+Z` | Auch die Auswahl wird wiederhergestellt. |
| Verlaufslimit | `historyLimit` ist standardmäßig 100. Dieses Beispiel speichert 50 Schritte. |
| Dokument wechseln | Mit `setHTML(html, { history: false })` lädst du ein Dokument mit neuem Verlauf. |

# Einfügen und Schema {#clipboard}

Registriere Erweiterungen für die Formate, die beim Einfügen erhalten bleiben sollen.

1. Kopiere das Beispiel unten und füge es in den Editor ein.
2. Fettschrift und Link bleiben erhalten. Kursivschrift wird zu normalem Text.
<div class="clipboard-sample"><p data-clipboard-sample><strong>Fetter Text</strong> · <em>Kursiver Text</em> · <a href="https://example.com/">Link</a></p></div>

| Situation | Verhalten |
| --- | --- |
| Formatierter Text | `Heading`, `Code` und `Link` sind aktiv. Kopiere von der Überschrift dieses Abschnitts bis zum Link unten. Beim Einfügen bleiben Überschrift, Inline-Code und Link erhalten. |
| Klartext | Einfacher Text wird nicht als HTML gelesen. |
| `Italic` | Aktiviere `Italic`, um Kursivschrift zu behalten. |

# IME-Eingabe {#ime}

Verwende die native Eingabemethode des Browsers und beobachte HTML über `onChange`.

1. Schreibe mit einem koreanischen IME „{{copy:imeSample}}“, bestätige die Eingabe und prüfe die Vorschau.
2. Prüfe, ob „{{copy:imeSample}}“ im Editor und in der HTML-Ausgabe steht.

| Situation | Verhalten |
| --- | --- |
| Während der Eingabe | Während der Eingabe pausiert die Normalisierung. |
| Vorschau | Halte die Vorschau vom Editor getrennt. |
| Beim Bearbeiten | `setHTML` bei jeder Änderung würde das ganze Dokument ersetzen. |

# Autovervollständigung {#suggestion}

Registriere die Erweiterungen aus `yurich/suggestion` und platziere eine `SuggestionList` neben `EditorContent`.

1. Tippe `@` und drücke Enter. `@{{copy:person}}` erscheint. Die Rücktaste löscht die ganze Erwähnung.
2. Tippe am Anfang der leeren Zeile `/` und wähle **{{copy:headingTwo}}**. Der folgende Text erscheint als Überschrift.
3. Tippe nach einem Leerzeichen `:` und wähle 🎉 mit ↓ und Enter oder durch Antippen.

| Situation | Verhalten |
| --- | --- |
| ↑ ↓ · Esc · IME | Mit ↑ und ↓ wechselst du den Eintrag. Esc schließt die Liste und behält die Eingabe. Die Suche wartet auf den Abschluss der IME-Eingabe. |
| Namenssuche | Bei einem Array findest du mit `@John` den Eintrag `John Smith`. Das erste Leerzeichen beendet die Suche. |
| Serversuche | Übergib das `signal` aus `items(query, signal)` an `fetch`. Beim erneuten Rendern läuft die Suche weiter. Ein neuer Suchbegriff oder das Schließen der Liste bricht die Anfrage ab. |
| Eigene Liste | Nutze für eine eigene Liste `useSuggestion(editor)` anstelle von `SuggestionList`. Übergib `listProps` an die Liste und `getItemProps(i)` an die jeweilige Option. |
| Nach der Auswahl | Pfad zur ID der ersten Erwähnung in einem leeren Dokument `getJSON().content[0].content[0].marks[0].attrs['data-mention-id']` → `"42"`. Prüfe eingefügte IDs und Berechtigungen auf dem Server. |

# HTML und JSON exportieren {#html-and-json}

Nutze `getHTML()` zum Speichern und erneuten Öffnen sowie `getJSON()` für strukturierte Daten.

1. Klicke auf **{{copy:export}}**.
2. Der Callback erhält HTML und JSON mit einer `bold`-Markierung am Text.

| Situation | Verhalten |
| --- | --- |
| JSON | Behandle JSON als unveränderlich. |
| Erneut öffnen | Zum Laden verwende HTML, wie unter [Speichern und Wiederherstellen](/yurich/de/#save-and-restore-html). |

# Reaktiver Zustand in React {#react-state}

Abonniere mit `useEditorState` einen im Selektor berechneten Wert.

1. „{{copy:stateSample}}“ hat anfangs die Länge {{copy:stateLength}}.
2. Drücke am Ende die Eingabetaste, um die Länge um eins zu erhöhen.

| Situation | Verhalten |
| --- | --- |
| Zeichenanzahl | `getCharacterCount()` und `maxLength` zählen gleich. `👍🏽`, `👨‍👩‍👧‍👦` und ein Zeilenumbruch zählen jeweils als ein Zeichen. |
| Einfache Werte | Einfache Statuswerte sollten primitiv sein. |
| Werkzeugleiste | Nutze `useToolbarButton` für Befehle und `useCanUndo` und `useCanRedo` für den Verlauf. |
