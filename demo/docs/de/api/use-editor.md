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

Abonniert den aktiven Zustand eines Befehls oder Formats für die Symbolleiste.

{{example:use-is-active}}

{{member:use-toolbar-button}}

Übergib die zurückgegebenen Props an ein `<button>`-Element. Der Hook setzt `type="button"` und deaktiviert die Schaltfläche, wenn der Editor schreibgeschützt oder nicht eingebunden ist. Er behält die Auswahl bei und fokussiert den Editor vor der Ausführung.

Bei einem Befehlsnamen setzt der Hook auch `aria-pressed`. Für einzelne Aktionen erhält eine Callback-Funktion den fokussierten Editor. Für eine eigene Fokussteuerung rufe `editor.execute()` in deinem Event-Handler auf.

{{example:use-toolbar-button}}

{{member:use-can-undo}}

Abonniert die Verfügbarkeit der Rücknahme.

{{example:use-can-undo}}

{{member:use-can-redo}}

Abonniert die Verfügbarkeit der Wiederholung.

{{example:use-can-redo}}

[React-Zustand anbinden](/yurich/features/react-state/)
