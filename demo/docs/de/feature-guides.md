# Fettdruck {#bold}

Füge `Bold` zu `extensions` hinzu, verbinde die Schaltfläche mit `toggleBold` und lies den Zustand mit `useIsActive`.

Markiere „Yurich“ und klicke auf **{{copy:bold}}**. Das HTML enthält `<strong>Yurich</strong>`. Ein weiterer Klick entfernt die Formatierung. Gib `**Yurich**` ein, um `Yurich` fett zu schreiben. Mache den letzten Schritt rückgängig, um die Sternchen wiederherzustellen.

`Mod+B` führt denselben Befehl aus. Setze den Cursor in den Text, drücke `Mod+B` und schreibe weiter. Neu eingegebener Text wird fett. Drücke `Mod+B` erneut, um ohne Fettdruck weiterzuschreiben. Teilweise fett formatierte Auswahlen werden vollständig fett.

# Kursivschrift {#italic}

Aktiviere `Italic` und verbinde den Button mit `toggleItalic`. Erhalte die Auswahl über `onMouseDown`.

Markiere „Yurich“ und klicke auf **{{copy:italic}}**. Das Ergebnis enthält `<em>Yurich</em>`.

Drücke `Mod+I` am Cursor, um kursiv weiterzuschreiben. Erneutes Drücken schaltet die Kursivschrift für neue Eingaben aus. Eingelesenes `<i>` wird zu `<em>` normalisiert.

# Unterstreichung {#underline}

Aktiviere `Underline` und rufe `toggleUnderline` über den Button auf.

Markiere „Yurich“ und klicke auf **{{copy:underline}}**. Das Ergebnis enthält `<u>Yurich</u>`. Wiederhole den Klick zum Entfernen.

Schalte das Format am Cursor ein, damit es für neu eingegebenen Text gilt. Das Tastenkürzel ist `Mod+U`. Für einen anklickbaren Verweis verwende `Link`.

# Durchstreichung {#strikethrough}

Aktiviere `Strikethrough` und verwende `toggleStrikethrough` für ausgewählten Text.

Markiere „Yurich“ und klicke auf **{{copy:strike}}**. Die Ausgabe enthält `<s>Yurich</s>`, und der Text bleibt erhalten.

Schalte das Format am Cursor ein, damit es für neu eingegebenen Text gilt. Das Tastenkürzel ist `Mod+Shift+S`. Eingelesenes `<del>` wird zu `<s>`.

# Inline-Code {#code}

Aktiviere `Code` und verwende `toggleCode` für kurze Codefragmente im Absatz.

Markiere „fetch()“ und klicke auf **{{copy:inlineCode}}**. Du erhältst `<code>fetch()</code>`.

Schalte das Format am Cursor ein, damit es für neu eingegebenen Text gilt. Verwende einen [Codeblock](/yurich/de/features/code-block/) für mehrere Zeilen mit erhaltenen Umbrüchen.

# Link {#link}

Aktiviere `Link` und rufe `editor.execute('setLink', { href })` auf. Das Beispiel bewahrt die Auswahl beim Eingeben der URL.

Wähle „{{copy:demoLink}}“, klicke auf **{{copy:addLink}}** und gib `https://example.com` ein. Im Link kannst du **{{copy:removeLink}}** verwenden.

Erlaubt sind `http://`, `https://` und `mailto:`. Ohne Auswahl wird die URL als Linktext eingefügt. Mit `Link` wird eine URL nach einem Leerzeichen, der Eingabetaste oder beim Einfügen zum Link. Füge eine URL über einer Auswahl ein, um den ausgewählten Text zu verlinken.

# Überschrift {#heading}

Aktiviere `Heading` und übergib `setHeading` eine Zahl von 1 bis 6.

Klicke im Absatz „{{copy:headingSample}}“ auf **{{copy:headingTwo}}**. Es entsteht `{{copy:headingResult}}`. **{{copy:paragraph}}** wandelt die Überschrift zurück. Tippe am Absatzanfang `#` oder `##` und drücke die Leertaste für eine Überschrift der Ebene 1 oder 2.

Der Befehl gilt für alle ausgewählten Blöcke. Als Überschrift verlässt ein Element seine Liste.

# Nummerierte Liste {#ordered-list}

Aktiviere `OrderedList` und verwende `toggleOrderedList` für eine Abfolge von Schritten.

Wähle beide Absätze und klicke auf **{{copy:ordered}}**. Die Ausgabe ist ein `<ol>` mit zwei `<li>`-Elementen. Tippe am Absatzanfang `1.` und drücke die Leertaste, um eine nummerierte Liste zu beginnen.

Mit dem Cursor in einem Eintrag betrifft der Befehl diesen Eintrag. Das Entfernen eines mittleren Eintrags kann die Liste teilen.

# Aufzählung {#unordered-list}

Aktiviere `UnorderedList` und verbinde die Schaltfläche mit `toggleUnorderedList`.

Wähle „{{copy:unorderedFirst}}“ und „{{copy:unorderedSecond}}“ und klicke auf **{{copy:unordered}}**. Das HTML enthält ein `<ul>` mit zwei `<li>`-Elementen. Tippe am Absatzanfang `-` und drücke die Leertaste, um eine Aufzählung zu beginnen.

Ist auch `OrderedList` aktiviert, kannst du den Listentyp ausgewählter Einträge wechseln.

# Zitatblock {#blockquote}

Aktiviere `Blockquote` und verknüpfe die Schaltfläche mit `toggleBlockquote`.

Setze den Cursor in den Absatz und klicke auf **{{copy:quote}}**. Die Ausgabe lautet `{{copy:quoteResult}}`. Tippe am Absatzanfang `>` und drücke die Leertaste, um ein Blockzitat zu erstellen.

Gestalte das Zitat in deiner Anwendung. Ein in ein Zitat umgewandelter Eintrag verlässt seine Liste.

# Codeblock {#code-block}

Aktiviere `CodeBlock` und verwende `toggleCodeBlock` für einen separaten `<pre>`-Block.

Klicke im Beispielabsatz auf **{{copy:codeBlock}}**. Die Ausgabe lautet `{{copy:codeBlockResult}}`.

Einfügen von Text behält Zeilenumbrüche bei. Syntaxhervorhebung kannst du in der Anwendung ergänzen.

# Textausrichtung {#text-align}

Aktiviere `TextAlign` und verbinde die Schaltflächen für links, zentriert, rechts und Blocksatz.

Klicke im Beispiel auf **{{copy:center}}**. HTML hat `style="text-align: center"`, JSON enthält unter `attrs.textAlign` den Wert `"center"`.

Der Befehl gilt für alle ausgewählten Blöcke. Aktiviere `TextAlign` auch beim erneuten Laden.

# Rückgängig und Wiederholen {#history}

Der Verlauf ist eingebaut. Nutze `useCanUndo` und `useCanRedo` für die Zustände der Schaltflächen.

Bearbeite den Text und klicke auf **{{copy:undo}}** und **{{copy:redo}}**. Auch die Auswahl wird wiederhergestellt.

`historyLimit` ist standardmäßig 100. Mit `setHTML(html, { history: false })` lädst du ein Dokument mit neuem Verlauf.

# Einfügen und Schema {#clipboard}

Registriere Erweiterungen für die Formate, die beim Einfügen erhalten bleiben sollen.

Kopiere das Beispiel unten und füge es in den Editor ein. Fettschrift und Link bleiben erhalten. Kursivschrift wird zu normalem Text.
<div class="clipboard-sample"><p data-clipboard-sample><strong>Fetter Text</strong> · <em>Kursiver Text</em> · <a href="https://example.com/">Link</a></p></div>

`Heading`, `Code` und `Link` sind aktiv. Kopiere von der Überschrift dieses Abschnitts bis zum Link unten. Beim Einfügen bleiben Überschrift, Inline-Code und Link erhalten. Einfacher Text wird nicht als HTML gelesen. Das Ablegen per Drag-and-drop ist deaktiviert. Aktiviere `Italic`, um Kursivschrift zu behalten.

# IME-Eingabe {#ime}

Verwende die native Eingabemethode des Browsers und beobachte HTML über `onChange`.

Schreibe mit einem koreanischen IME „한글“, bestätige die Eingabe und prüfe die Vorschau. Während der Eingabe pausiert die Normalisierung.

Halte die Vorschau vom Editor getrennt. `setHTML` bei jeder Änderung würde das ganze Dokument ersetzen.

# HTML und JSON exportieren {#html-and-json}

Nutze `getHTML()` zum Speichern und erneuten Öffnen sowie `getJSON()` für strukturierte Daten.

Klicke auf **{{copy:export}}**. Der Callback erhält HTML und JSON mit einer `bold`-Markierung am Text.

Behandle JSON als unveränderlich. Zum Laden verwende HTML, wie unter [Speichern und Wiederherstellen](/yurich/de/#save-and-restore-html).

# Reaktiver Zustand in React {#react-state}

Abonniere mit `useEditorState` einen im Selektor berechneten Wert.

„{{copy:stateSample}}“ hat anfangs die Länge {{copy:stateLength}}. Drücke am Ende die Eingabetaste, um die Länge um eins zu erhöhen. `getCharacterCount()` und `maxLength` zählen gleich. `👍🏽`, `👨‍👩‍👧‍👦` und ein Zeilenumbruch zählen jeweils als ein Zeichen.

Einfache Statuswerte sollten primitiv sein. Für Formate und Verlauf gibt es `useIsActive`, `useCanUndo` und `useCanRedo`.
