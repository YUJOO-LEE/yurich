# Verlauf {#history}

`editor.history` (`EditorHistory`) stellt Inhalt und Auswahl gemeinsam wieder her. Mit Schreibschutz sind beide Richtungen gesperrt.

{{member:undo}}

Macht die letzte Änderung rückgängig. Eingaben mit weniger als 300 ms Abstand bilden einen Schritt.

{{example:undo}}

{{member:redo}}

Stellt die zuletzt zurückgenommene Änderung wieder her. Eine neue Bearbeitung leert den Wiederholungsstapel.

{{example:redo}}

{{member:can-undo}}

Bei verfügbarer Rücknahme ist der Wert `true`. In React mit `useCanUndo` abonnieren.

{{example:can-undo}}

{{member:can-redo}}

Bei verfügbarer Wiederholung ist der Wert `true`. In React mit `useCanRedo` abonnieren.

{{example:can-redo}}

[Bearbeitung und Verlauf](/yurich/features/history/)
