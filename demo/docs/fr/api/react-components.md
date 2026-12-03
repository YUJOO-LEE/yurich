# Afficher le champ éditable {#react-components}

Placez `EditorContent` dans `EditorProvider`. Les descendants lisent l’instance avec `useEditorContext()`. `className` définit la classe CSS, `ariaLabel` nomme le champ et `ariaDescribedBy` pointe vers l’ID du texte d’aide. Remonter le champ avec la même instance conserve le contenu et l’historique. Le glisser-déposer est désactivé.

{{example:api-components}}

[Démarrage rapide](/yurich/#quick-start)
