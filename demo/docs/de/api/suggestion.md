# Autovervollständigung {#suggestion}

`yurich/suggestion` (v0.6+) · [Anleitung](/yurich/features/suggestion/) · Nutze pro Editor einmal `SuggestionList` oder `useSuggestion(editor)`.

{{member:mention}}

Registriere `Mention` zum direkten Einfügen. Übergib `items` an `configure` für die Suche mit `@`.

| Feld | Typ | Beschreibung |
| --- | --- | --- |
| `id` | `string \| number` | Nicht leere Zeichenfolge ohne reine Leerzeichen oder endliche Zahl. |
| `label` | `string` | Name ohne führendes `@`. |

{{example:mention}}

{{member:insert-mention}}

Fügt den Namen am Cursor ein. Prüfe eingefügte IDs und Berechtigungen auf dem Server. HTML und JSON speichern die ID als Zeichenfolge. Markdown behält nur den angezeigten Namen.

{{example:insert-mention}}

{{member:suggestion-items}}

Arrays werden nach Teiltreffern in `label` durchsucht, unabhängig von Groß- und Kleinschreibung. Eine Funktion erhält den Suchbegriff ohne Auslöser und liefert die anzuzeigenden Treffer. Übergib `signal` an `fetch`, um alte Anfragen abzubrechen.

{{example:suggestion-items}}

{{member:slash-commands}}

Am Zeilenanfang zeigt `/` verfügbare Befehle. Übergib ein Array und registriere die zugehörigen Erweiterungen.

{{example:slash-commands}}

{{member:suggestion-options}}

Der Auslöser darf weder leer sein noch Leerraum enthalten. Das erste Leerzeichen beendet die Suche. Vor `onSelect` entfernt Yurich Auslöser und Suchbegriff.

{{example:custom-trigger}}

{{member:suggestion-list}}

Zeigt Schaltflächen nur bei Treffern. `ariaLabel` entspricht standardmäßig dem Auslöser.

| Feld | Typ | Beschreibung |
| --- | --- | --- |
| `editor` | `EditorInstance` | `useEditor()` |
| `className?` | `string` | CSS |
| `ariaLabel?` | `string` | `aria-label` |

{{member:use-suggestion}}

Gibt im geschlossenen Zustand `null` zurück. Übernimm die folgenden Props für Fokus und Tastaturnavigation.

| Rückgabe | Typ | Beschreibung |
| --- | --- | --- |
| `trigger`, `query` | `string` | `@John` → `@`, `John` |
| `items` | `readonly SuggestionItem[]` | Aktuelle Treffer |
| `activeIndex` | `number` | Aktiver Index ab 0 |
| `loading` | `boolean` | Warten auf Ergebnisse |
| `error?` | `unknown` | Suchfehler |
| `select` | `(index: number) => void` | Treffer übernehmen |
| `close` | `() => void` | Eingabe behalten und schließen |
| `listProps` | `object` | `role="listbox"`, `id`, `aria-busy` |
| `getItemProps` | `(index: number) => object` | `role="option"`, `id`, `tabIndex`, `aria-selected`, `onMouseDown`, `onClick` |

{{example:use-suggestion}}

[Autovervollständigung](/yurich/features/suggestion/) · [getSelectionRect()](/yurich/api/selection/#get-selection-rect)
