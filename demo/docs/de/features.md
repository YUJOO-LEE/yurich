# Funktionen {#features}

Absätze und Zeilenumbrüche stehen standardmäßig zur Verfügung. Formate wie Fettdruck, Listen oder Links kommen über Erweiterungen hinzu. Dieselben Regeln gelten beim Laden, Einfügen und Exportieren.

## Inline-Formatierung {#inline-formatting}

| Erweiterung | Befehl | Tastenkürzel |
| --- | --- | --- |
| [`Bold`](/yurich/features/bold/) | `toggleBold` | `Mod+B` |
| [`Italic`](/yurich/features/italic/) | `toggleItalic` | `Mod+I` |
| [`Underline`](/yurich/features/underline/) | `toggleUnderline` | `Mod+U` |
| [`Strikethrough`](/yurich/features/strikethrough/) | `toggleStrikethrough` | `Mod+Shift+S` |
| [`Code`](/yurich/features/code/) | `toggleCode` | |
| [`Link`](/yurich/features/link/) | `setLink`, `removeLink` | |
| [`Image`](/yurich/features/image/) | `pickImage`, `insertImage`, `uploadImage`, `updateImage`, `removeImage` | |

`Mod` entspricht auf macOS der Befehlstaste und unter Windows und Linux der Strg-Taste. Inline-Formate gelten für den markierten Text oder für den Text, den du nach dem Einschalten am Cursor eingibst. Wenn nur ein Teil der Auswahl formatiert ist, wird das Format beim Umschalten auf die ganze Auswahl angewandt.

Übergib `{ href: 'https://example.com' }` an `editor.execute('setLink', value)`. Bei markiertem Text wird die Auswahl verlinkt. Ohne Auswahl dient die eingefügte URL als Linktext. `removeLink` entfernt Links in der Auswahl oder am Cursor. Als Präfix sind `http://`, `https://` und `mailto:` erlaubt.

## Blöcke und Listen {#blocks-and-lists}

| Erweiterung | Befehl | Ausgabe |
| --- | --- | --- |
| [`Heading`](/yurich/features/heading/) | `setHeading` mit einer Zahl von 1 bis 6, `removeHeading` | Überschrift oder Absatz |
| [`OrderedList`](/yurich/features/ordered-list/) | `toggleOrderedList` | Nummerierte Liste |
| [`UnorderedList`](/yurich/features/unordered-list/) | `toggleUnorderedList` | Aufzählung |
| [`Blockquote`](/yurich/features/blockquote/) | `toggleBlockquote` | Zitatblock |
| [`TaskList`](/yurich/features/task-list/) | `toggleTaskList`, `toggleTaskChecked` | Checkliste |
| [`Table`](/yurich/features/table/) | `insertTable`, `mergeCells`, `splitCell` | Tabelle |
| [`CodeHighlight`](/yurich/features/code-highlight/) | `toggleCodeBlock`, `setCodeLanguage` | Syntaxhervorhebung |
| [`CodeBlock`](/yurich/features/code-block/) | `toggleCodeBlock` | Vorformatierter Block |

Blockbefehle gelten für die ausgewählten Blöcke. Listenbefehle ändern die ausgewählten Einträge und teilen die umgebende Liste bei Bedarf auf. Ein reiner Texteintrag verlässt die Liste, wenn du ihn in eine Überschrift, ein Zitat oder einen Codeblock umwandelst. Enthält der Eintrag einen Absatz, eine Unterliste oder eine Tabelle, bleibt er in der Liste. Nur der ausgewählte Textblock ändert sich.

## Textausrichtung {#text-alignment}

Aktiviere [`TextAlign`](/yurich/features/text-align/) und verwende `alignLeft`, `alignCenter`, `alignRight` oder `alignJustify`. Die Ausrichtung wird in HTML als `text-align` und in JSON als `attrs.textAlign` gespeichert.

## Bearbeitung und Verlauf {#editing-and-history}

[Rückgängig und Wiederholen](/yurich/features/history/), [Einfügen und Schema](/yurich/features/clipboard/), [IME-Eingabe](/yurich/features/ime/), [Autovervollständigung](/yurich/features/suggestion/)

- Der Editor verwendet die Texteingabe des Browsers und pausiert die Normalisierung während der IME-Eingabe.
- Eingefügtes HTML wird nach dem aktiven Schema gefiltert. Einfacher Text bleibt Text. Mit `Image` kannst du Bilddateien aus der Zwischenablage einfügen oder in den Editor ziehen.
- Verwende `editor.history.undo()` und `editor.history.redo()` oder `Mod+Z`, `Mod+Shift+Z` und `Mod+Y`. Inhalt und Auswahl werden gemeinsam wiederhergestellt.
- Mit `useCanUndo(editor)` und `useCanRedo(editor)` hältst du den Zustand der Verlaufsschaltflächen aktuell.

## HTML und JSON {#html-and-json}

[HTML und JSON exportieren](/yurich/features/html-and-json/)

- Lies HTML mit `editor.getHTML()` oder `onChange`. Lade es mit `initialValue` oder `editor.setHTML(html)`.
- `editor.getJSON()` und `onChangeJSON` liefern strukturierte Daten. Behandle diese JSON-Daten als unveränderlich. Die öffentliche API lädt HTML.
- `toHTML(element, extensions)` und `toJSON(element, extensions)` serialisieren ein DOM-Element anhand der angegebenen Erweiterungen.

Das vollständige Beispiel steht unter [HTML speichern und wiederherstellen](/yurich/#save-and-restore-html).

## React-Integration {#react-integration}

[Reaktiver Zustand in React](/yurich/features/react-state/) · [useToolbarButton](/yurich/api/use-editor/#use-toolbar-button)

- Erstelle den Editor mit `useEditor`, gib ihn an `EditorProvider` weiter und binde den bearbeitbaren Bereich über `EditorContent` ein.
- Im Provider erhältst du den Editor über `useEditorContext`. Verbinde Schaltflächen mit `useToolbarButton`. Abonniere Formate mit `useIsActive` und abgeleitete Werte mit `useEditorState`.
- Gestalte den Bereich mit `className` und beschrifte ihn mit `ariaLabel` oder `ariaDescribedBy`.

Unter [Eigene Erweiterungen](/yurich/extensions/) erfährst du, wie du Formate, Blöcke und Befehle hinzufügst. Die Signaturen stehen in der [API-Referenz](/yurich/api/).
