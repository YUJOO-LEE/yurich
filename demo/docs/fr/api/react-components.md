# Composants React {#react-components}

Partagez l’éditeur avec `EditorProvider` et affichez le champ avec `EditorContent`.

{{member:editor-provider}}

Passez le résultat de `useEditor()` à `editor`. Les enfants y accèdent avec `useEditorContext()`.

{{example:editor-provider}}

{{member:editor-content}}

Le remontage avec la même instance conserve le contenu et l’historique. Enregistrez `Image` pour coller ou déposer des fichiers image.

**`EditorContentProps`**

| Prop | Type | Description |
| --- | --- | --- |
| `className?` | `string` | Classe CSS du champ. |
| `ariaLabel?` | `string` | Nom accessible du champ. |
| `ariaDescribedBy?` | `string` | ID du texte d’aide. |
| `placeholder?` | `string` | Indication affichée en CSS lorsque le champ est vide. |

{{example:editor-content}}

`placeholder` définit `aria-placeholder` sur le champ. Un champ sans texte, image, tableau ni tâche reçoit aussi `data-empty`. Affichez l’indication avec CSS.

```css
.body[data-empty]:not(:focus)::before {
  content: attr(aria-placeholder);
  float: inline-start;
  height: 0;
  pointer-events: none;
  color: #767676;
}
```

[Démarrage rapide](/yurich/#quick-start)
