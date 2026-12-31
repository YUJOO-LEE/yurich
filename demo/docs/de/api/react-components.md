# React-Komponenten {#react-components}

`EditorProvider` stellt die Instanz bereit. `EditorContent` zeigt das Eingabefeld an.

{{member:editor-provider}}

Das Ergebnis von `useEditor()` als `editor` übergeben. Kinder greifen mit `useEditorContext()` darauf zu.

{{example:editor-provider}}

{{member:editor-content}}

Erneutes Einhängen mit derselben Instanz erhält Inhalt und Verlauf. Mit `Image` kannst du Bilddateien aus der Zwischenablage einfügen oder in den Editor ziehen.

**`EditorContentProps`**

| Prop | Typ | Beschreibung |
| --- | --- | --- |
| `className?` | `string` | CSS-Klasse des Felds. |
| `ariaLabel?` | `string` | Barrierefreier Name des Felds. |
| `ariaDescribedBy?` | `string` | ID des Hilfetexts. |
| `placeholder?` | `string` | Bei leerem Feld per CSS sichtbarer Hinweis. |

{{example:editor-content}}

`placeholder` setzt `aria-placeholder` am Feld. Wenn weder Text noch Bilder, Tabellen oder Aufgaben vorhanden sind, kommt `data-empty` hinzu. Zeige den Hinweis mit CSS an.

```css
.body[data-empty]:not(:focus)::before {
  content: attr(aria-placeholder);
  float: inline-start;
  height: 0;
  pointer-events: none;
  color: #767676;
}
```

[Schnellstart](/yurich/#quick-start)
