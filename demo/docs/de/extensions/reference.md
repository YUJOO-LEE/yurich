# Referenz für Erweiterungen {#reference}

Mit diesen Feldern definierst du ein `Extension`-Objekt. Ein Beispiel für Attributprüfung und eigene Befehle findest du unter [Erweiterung definieren](/yurich/extensions/extension-object/).

| Feld | Zweck |
| --- | --- |
| `name` | Eindeutiger Erweiterungsname |
| `marks` | Inline-Tags, JSON-Typen, Aliasse und Attributregeln |
| `blocks` | Block-Tags, JSON-Typen, Aliasse und feste JSON-Attribute |
| `blockStyles` | Erlaubte CSS-Eigenschaften und Werte auf Blöcken |
| `commands` | Verknüpft Befehlsnamen mit Funktionen, die Editor und Wert erhalten |
| `keyboardShortcuts` | Ordnet Tastenkombinationen Befehlen zu |
| `isActive` | Gibt das aktive Format an. Für eigene Umschaltflächen, die du per Befehlsnamen einbindest, nutzt `useToolbarButton` diesen Wert für `aria-pressed`. |

Eine Attributregel gibt den beizubehaltenden Wert oder `null` zurück. Verwende öffentliche Methoden wie `setMark`, `setBlock` und `setBlockStyle`. Direkte DOM-Änderungen führst du in [`editor.change(edit)`](/yurich/api/content/#change) aus, damit sie normalisiert und im Verlauf erfasst werden. Die [Erweiterungs-API](/yurich/api/commands-and-state/) listet alle Methoden.

[mark(), block(), Extension](/yurich/api/extensions/)
