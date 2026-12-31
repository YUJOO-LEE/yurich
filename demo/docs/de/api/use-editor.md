# React-Hooks {#use-editor}

Rufe Hooks auf der obersten Ebene einer React-Komponente auf. Importiere `useToolbarButton` aus `yurich/toolbar` und die übrigen Hooks aus `yurich`.

{{member:use-editor-hook}}

Liefert für die Lebensdauer der Komponente dieselbe Instanz.

| Option | Typ | Beschreibung |
| --- | --- | --- |
| `extensions` | `Extension[]` | Erforderliche Liste der Erweiterungen. |
| `initialValue?` | `string` | Einmalig gelesenes HTML. |
| [`readOnly?`](/yurich/api/editor-instance/#set-editable) | `boolean` | Sperrt Änderungen und reagiert auf neue Werte. (Standard `false`) |
| `inputRules?` | `boolean` | Aktiviert die automatische Formatierung beim Tippen. Mit `inputRules: false` bleiben die Befehle verfügbar. (Standard `true`) |
| `autoLink?` | `boolean` | Mit `Link` wird eine URL nach einem Leerzeichen, der Eingabetaste oder beim Einfügen zum Link. Füge eine URL über einer Auswahl ein, um den ausgewählten Text zu verlinken. (`true`) |
| [`maxLength?`](/yurich/api/content/#get-character-count) | `number` | Maximale Zeichenzahl, standardmäßig unbegrenzt. Beim Einfügen wird nur der passende Teil übernommen. |
| [`onChange?`](/yurich/api/events/#on-change) | `(html: string) => void` | Empfängt das aktualisierte HTML. |
| [`onChangeJSON?`](/yurich/api/events/#on-change-json) | `(json: DocumentJSON) => void` | Empfängt den aktualisierten Dokumentbaum. |
| `sanitize?` | `boolean` | Filtert ausgegebenes HTML. (Standard `true`) |
| `historyLimit?` | `number` | Maximale Anzahl an Rücknahmen. (Standard `100`) |
| [`markdown?`](/yurich/api/editor-instance/#get-markdown) | `typeof Markdown` | Aktiviert Markdown-Import und -Export. |

{{example:use-editor-hook}}

{{member:use-editor-context}}

Liefert den Editor des nächsten `EditorProvider`. Außerhalb tritt ein Fehler auf.

{{example:use-editor-context}}

{{member:use-editor-state}}

Aktualisiert die Komponente bei Wertänderungen. Ständig neue Objekte verursachen zusätzliche Renderzyklen.

{{example:use-editor-state}}

{{member:use-is-active}}

Abonniere den Zustand einer Formatierung, um ihn auch außerhalb einer Schaltfläche anzuzeigen.

{{example:use-is-active}}

{{member:use-toolbar-button}}

Übergib die zurückgegebenen Props an ein `<button>`-Element. Der Hook setzt `type="button"` und deaktiviert die Schaltfläche, wenn der Editor schreibgeschützt oder nicht eingebunden ist. Er behält die Auswahl bei und fokussiert den Editor vor der Ausführung.

| Befehl | Verhalten der Schaltfläche |
| --- | --- |
| `toggleBold`, `setHeading` | Aktualisiert `aria-pressed` je nach Format. Das gilt auch für Umschaltflächen aus `mark()` und `block()`. |
| `clearFormatting` | Erfordert eine Auswahl. Einmalige Aktionen wie diese und `pickImage` setzen kein `aria-pressed`. |
| `removeLink` | Ist aktivierbar, wenn der Cursor oder die Auswahl in einem Link liegt. |
| `updateImage`, `removeImage` | Ist verfügbar, wenn ein Bild ausgewählt ist. |
| `mergeCells`, `splitCell` | Zum Verbinden wähle mindestens zwei Zellen als Rechteck aus. Eine verbundene Zelle lässt sich teilen. |

Für eine [eigene Schaltfläche](/yurich/extensions/extension-object/) übergib `action` und optional `state`. Beide erhalten denselben Editor. `action` läuft, sobald der Editor wieder den Fokus hat.

`state` kann `disabled` zum Deaktivieren der Schaltfläche und `pressed` für `aria-pressed` zurückgeben. Lass `pressed` bei einmaligen Aktionen weg. Um den Fokus selbst zu steuern, rufe `editor.execute()` im eigenen Event-Handler auf.

{{example:use-toolbar-button}}

{{member:use-can-undo}}

Abonniert die Verfügbarkeit der Rücknahme.

{{example:use-can-undo}}

{{member:use-can-redo}}

Abonniert die Verfügbarkeit der Wiederholung.

{{example:use-can-redo}}

[React-Zustand anbinden](/yurich/features/react-state/)
