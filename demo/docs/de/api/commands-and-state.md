# Befehle ausführen und Zustand lesen {#commands-and-state}

{{example:api-commands}}

`execute` führt einen benannten Befehl aus. `isActive` prüft die Auswahl. Die Instanz bleibt gleich, deshalb liest die Werkzeugleiste ihren Zustand über die Hooks. Gib für `useEditorState` nach Möglichkeit primitive Werte zurück, um unnötige Renderings zu vermeiden.

[React-Zustand anbinden](/yurich/features/react-state/)
