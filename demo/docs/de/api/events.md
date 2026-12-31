# Ereignisse {#events}

Inhalte als HTML oder JSON empfangen oder auch Änderungen an Auswahl und Verlauf abonnieren.

{{member:on-change}}

In `useEditor` angeben, um HTML höchstens einmal pro Frame zu erhalten. Bei `history: false` kann auch identisches HTML gemeldet werden.

{{example:on-change}}

{{member:on-change-json}}

Empfängt JSON höchstens einmal pro Frame. `doc.content` enthält die obersten Blöcke.

{{example:on-change-json}}

{{member:subscribe}}

Abonniert Änderungen an Inhalt, Auswahl, Modus, Verlauf und Erweiterungen. Die zurückgegebene Funktion beendet das Abonnement.

{{example:subscribe}}

{{member:revision}}

Steigt bei Änderungen an Inhalt, Auswahl, Modus, Verlauf oder Schema. Ein Befehlswechsel kann Abonnenten benachrichtigen, ohne den Wert zu erhöhen. Verwende `useIsActive` für den Befehlsstatus.

{{example:revision}}
