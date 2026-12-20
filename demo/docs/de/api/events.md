# Ereignisse {#events}

Inhalte als HTML oder JSON empfangen oder auch Änderungen an Auswahl und Verlauf abonnieren.

{{member:on-change}}

In `useEditor` angeben, um HTML höchstens einmal pro Frame zu erhalten. Bei `history: false` kann auch identisches HTML gemeldet werden.

{{example:on-change}}

{{member:on-change-json}}

Empfängt JSON höchstens einmal pro Frame. `doc.content` enthält die obersten Blöcke.

{{example:on-change-json}}

{{member:subscribe}}

Abonniert Änderungen an Inhalt, Auswahl, Modus und Verlauf. Die zurückgegebene Funktion beendet das Abonnement.

{{example:subscribe}}

{{member:revision}}

Steigt bei jeder Benachrichtigung, auch wenn sich nur die Auswahl ändert.

{{example:revision}}
