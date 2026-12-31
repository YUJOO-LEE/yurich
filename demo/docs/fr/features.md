# Fonctionnalités {#features}

Les paragraphes et les sauts de ligne sont disponibles par défaut. Déclarez les extensions correspondant aux formats souhaités, comme le gras, les listes ou les liens. Les mêmes règles s’appliquent au chargement, au collage et à l’export.

## Mise en forme en ligne {#inline-formatting}

| Extension | Commande | Raccourci |
| --- | --- | --- |
| [`Bold`](/yurich/features/bold/) | `toggleBold` | `Mod+B` |
| [`Italic`](/yurich/features/italic/) | `toggleItalic` | `Mod+I` |
| [`Underline`](/yurich/features/underline/) | `toggleUnderline` | `Mod+U` |
| [`Strikethrough`](/yurich/features/strikethrough/) | `toggleStrikethrough` | `Mod+Shift+S` |
| [`Code`](/yurich/features/code/) | `toggleCode` | |
| [`Link`](/yurich/features/link/) | `setLink`, `removeLink` | |
| [`Image`](/yurich/features/image/) | `pickImage`, `insertImage`, `uploadImage`, `updateImage`, `removeImage` | |

`Mod` correspond à Commande sur macOS et à Ctrl sous Windows et Linux. Les formats en ligne s’appliquent au texte sélectionné ou au texte saisi après activation à la position du curseur. Si seule une partie de la sélection possède déjà le format, la commande l’applique à toute la sélection.

Passez `{ href: 'https://example.com' }` à `editor.execute('setLink', value)`. Si du texte est sélectionné, le lien est appliqué à ce texte. Avec le curseur seul, l’URL est insérée comme texte du lien. `removeLink` retire le lien dans la sélection ou à la position du curseur. Les préfixes acceptés sont `http://`, `https://` et `mailto:`.

## Blocs et listes {#blocks-and-lists}

| Extension | Commande | Résultat |
| --- | --- | --- |
| [`Heading`](/yurich/features/heading/) | `setHeading` avec un nombre de 1 à 6, `removeHeading` | Titre ou paragraphe |
| [`OrderedList`](/yurich/features/ordered-list/) | `toggleOrderedList` | Liste numérotée |
| [`UnorderedList`](/yurich/features/unordered-list/) | `toggleUnorderedList` | Liste à puces |
| [`Blockquote`](/yurich/features/blockquote/) | `toggleBlockquote` | Citation |
| [`TaskList`](/yurich/features/task-list/) | `toggleTaskList`, `toggleTaskChecked` | Liste de tâches |
| [`Table`](/yurich/features/table/) | `insertTable`, `mergeCells`, `splitCell` | Tableau |
| [`CodeHighlight`](/yurich/features/code-highlight/) | `toggleCodeBlock`, `setCodeLanguage` | Coloration syntaxique |
| [`CodeBlock`](/yurich/features/code-block/) | `toggleCodeBlock` | Bloc préformaté |

Les commandes de bloc s’appliquent aux blocs sélectionnés. Les commandes de liste agissent sur les éléments sélectionnés et scindent la liste si nécessaire. Transformer un élément de texte simple en titre, en citation ou en bloc de code le retire de la liste. Si l’élément contient un paragraphe, une sous-liste ou un tableau, il reste dans la liste. Seuls les blocs de texte sélectionnés changent.

## Alignement du texte {#text-alignment}

Activez [`TextAlign`](/yurich/features/text-align/) puis utilisez `alignLeft`, `alignCenter`, `alignRight` ou `alignJustify`. L’alignement est enregistré sous `text-align` dans le HTML et `attrs.textAlign` dans le JSON.

## Édition et historique {#editing-and-history}

[Annuler et rétablir](/yurich/features/history/), [Collage et schéma](/yurich/features/clipboard/), [Composition avec un IME](/yurich/features/ime/), [Saisie automatique](/yurich/features/suggestion/)

- L’éditeur utilise la saisie du navigateur et suspend la normalisation pendant la composition IME.
- Le HTML collé suit le filtre du schéma actif. Le texte brut reste du texte. Enregistrez `Image` pour coller ou déposer des fichiers image.
- Utilisez `editor.history.undo()` et `editor.history.redo()`, ou `Mod+Z`, `Mod+Shift+Z` et `Mod+Y`. Le contenu et la sélection sont restaurés ensemble.
- Utilisez `useCanUndo(editor)` et `useCanRedo(editor)` pour maintenir l’état des boutons à jour.

## HTML et JSON {#html-and-json}

[Exporter le HTML et le JSON](/yurich/features/html-and-json/)

- Lisez le HTML avec `editor.getHTML()` ou `onChange`. Chargez-le avec `initialValue` ou `editor.setHTML(html)`.
- `editor.getJSON()` et `onChangeJSON` fournissent une sortie structurée. Traitez le JSON retourné comme immuable. L’entrée de l’API publique est du HTML.
- `toHTML(element, extensions)` et `toJSON(element, extensions)` sérialisent un élément du DOM selon les extensions indiquées.

Consultez [Enregistrer et restaurer le HTML](/yurich/#save-and-restore-html) pour un exemple complet.

## Intégration avec React {#react-integration}

[État réactif dans React](/yurich/features/react-state/) · [useToolbarButton](/yurich/api/use-editor/#use-toolbar-button)

- Créez l’éditeur avec `useEditor`, transmettez-le à `EditorProvider` et montez la zone d’édition avec `EditorContent`.
- Dans le provider, récupérez l’éditeur avec `useEditorContext` et reliez les boutons avec `useToolbarButton`. Suivez le format actif avec `useIsActive` ou une valeur calculée avec `useEditorState`.
- Stylisez la zone avec `className` et donnez-lui un nom ou une description avec `ariaLabel` ou `ariaDescribedBy`.

Pour ajouter un format, un bloc ou une commande, consultez les [extensions personnalisées](/yurich/extensions/). Les signatures figurent dans la [référence de l’API](/yurich/api/).
