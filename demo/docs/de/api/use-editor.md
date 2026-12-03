# Einen Editor erstellen {#use-editor}

{{example:api-options}}

`extensions` ist erforderlich. `initialValue` ist das einmal gelesene Start-HTML. `historyLimit` hat den Standardwert 100. `sanitize` ist standardmäßig `true` und steuert die Bereinigung des ausgegebenen HTML.

`onChange` liefert HTML, `onChangeJSON` liefert JSON. Pro Animationsframe kommt höchstens eine Meldung. `{ history: false }` kann auch bei unverändertem HTML eine Meldung auslösen.
