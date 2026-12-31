# Gras {#bold}

Ajoutez `Bold` à `extensions` et reliez le bouton avec `useToolbarButton(editor, 'toggleBold')`. Le hook conserve la sélection et actualise l’état du bouton.

1. Sélectionnez « Yurich » et cliquez sur **{{copy:bold}}**. La sortie contient `<strong>Yurich</strong>`.
2. Cliquez à nouveau pour retirer le gras.

| Situation | Comportement |
| --- | --- |
| Raccourci | Placez le curseur, appuyez sur `Mod+B` et saisissez du texte pour l’écrire en gras. Appuyez de nouveau pour continuer sans gras. |
| Sélection mixte | Le gras s’applique à toute la sélection si elle n’est formatée qu’en partie. |
| Format automatique | Tapez `**Yurich**` pour mettre `Yurich` en gras. Annulez la dernière action pour retrouver les astérisques. |

# Italique {#italic}

Activez `Italic` et reliez le bouton avec `useToolbarButton(editor, 'toggleItalic')`.

1. Sélectionnez « Yurich » et cliquez sur **{{copy:italic}}** pour obtenir `<em>Yurich</em>`.
2. Cliquez de nouveau sur le même bouton pour retirer la mise en forme.

| Situation | Comportement |
| --- | --- |
| Raccourci | Placez le curseur et appuyez sur `Mod+I` pour écrire en italique. Appuyez de nouveau pour continuer sans italique. |
| HTML | Une balise `<i>` à l’entrée est normalisée en `<em>`. |

# Soulignement {#underline}

Activez `Underline` et appelez `toggleUnderline` depuis le bouton.

1. Sélectionnez « Yurich » et cliquez sur **{{copy:underline}}**. La sortie contient `<u>Yurich</u>`.
2. Cliquez à nouveau pour retirer le soulignement.

| Situation | Comportement |
| --- | --- |
| Au curseur | Activez le format à la position du curseur pour l’appliquer au texte saisi ensuite. |
| Raccourci | Le raccourci est `Mod+U`. |
| `Link` | Pour un texte qui ouvre une URL, utilisez `Link`. |

# Texte barré {#strikethrough}

Activez `Strikethrough` et reliez le bouton à `toggleStrikethrough`.

1. Sélectionnez « Yurich » et cliquez sur **{{copy:strike}}**. La sortie contient `<s>Yurich</s>` et le texte reste dans le document.
2. Cliquez de nouveau sur le même bouton pour retirer la mise en forme.

| Situation | Comportement |
| --- | --- |
| Au curseur | Activez le format à la position du curseur pour l’appliquer au texte saisi ensuite. |
| Raccourci | Le raccourci est `Mod+Shift+S`. |
| HTML | Une balise `<del>` à l’entrée est normalisée en `<s>`. |

# Code en ligne {#code}

Activez `Code` et utilisez `toggleCode` pour un extrait court dans un paragraphe.

1. Sélectionnez « fetch() » et cliquez sur **{{copy:inlineCode}}**. La sortie contient `<code>fetch()</code>`.
2. Cliquez de nouveau sur le même bouton pour retirer la mise en forme.

| Situation | Comportement |
| --- | --- |
| Au curseur | Activez le format à la position du curseur pour l’appliquer au texte saisi ensuite. |
| Plusieurs lignes | Pour un extrait autonome avec des retours à la ligne, utilisez un [bloc de code](/yurich/fr/features/code-block/). |

# Lien {#link}

Activez `Link` et appelez `editor.execute('setLink', { href })`. L’exemple conserve la sélection lors de la saisie de l’URL.

1. Sélectionnez « {{copy:demoLink}} », cliquez sur **{{copy:addLink}}** et saisissez `https://example.com`.
2. Dans le lien, cliquez sur **{{copy:removeLink}}** pour le retirer.

| Situation | Comportement |
| --- | --- |
| URL | Les préfixes autorisés sont `http://`, `https://` et `mailto:`. |
| Sans sélection | Sans sélection, l’URL devient le texte du lien. |
| Liens automatiques | Avec `Link`, appuyez sur Espace ou Entrée après une URL, ou collez-la pour créer un lien. |
| Collage sur du texte | Collez une URL sur une sélection pour lier le texte sélectionné. |

# Image {#image}

Enregistrez `Image` depuis `yurich/image` et reliez le bouton de sélection de fichiers à `useToolbarButton(editor, 'pickImage')`. Les photos apparaissent à la position initiale du curseur. Si vous avez une URL, passez-la à `insertImage` avec le texte alternatif.

1. Placez le curseur avant « Yurich » et cliquez sur **{{copy:insertImage}}**.
2. Sélectionnez le logo et faites glisser un coin avec la souris ou le doigt pour le redimensionner en conservant ses proportions.
3. Cliquez sur **{{copy:resizeImage}}** pour fixer sa largeur à 48 pixels. Cliquez sur **{{copy:removeImage}}** pour retirer le logo.
4. Cliquez sur **{{copy:chooseImages}}**, collez une capture d’écran ou déposez une photo. L’aperçu apparaît uniquement dans l’éditeur.

| Situation | Comportement |
| --- | --- |
| Aperçu local | Avec `Image` seul, les fichiers sélectionnés, collés ou déposés restent sur votre appareil. Les aperçus locaux sont exclus du HTML et du JSON. |
| Sélecteur dédié | Passez la `FileList` directement à `editor.execute('uploadImage', input.files)`. Vous pouvez aussi passer un `File` ou un `File[]`. |
| Envoi immédiat | Avec `Image.configure({ upload })`, chaque sélection, collage ou dépôt déclenche un seul appel à `upload(files, signal)` pour tous les fichiers. Renvoyez un tableau d’URL dans l’ordre des fichiers, même pour une seule image. |
| Envoi manuel | Avec `autoUpload: false`, appelez `Image.uploadPending(editor)` à l’enregistrement. `upload(files, signal)` reçoit les fichiers restants en un seul appel. Les photos supprimées et les images ayant déjà une URL sont ignorées. |
| Enregistrement | Enregistrez `editor.getHTML()` après la réussite de `await Image.uploadPending(editor)`. Enregistrez le HTML pour conserver leurs dimensions. |
| Annulation | Transmettez `signal` à `fetch`. Supprimer la dernière copie d’une photo annule toute la requête. Vous pouvez renvoyer les autres photos. |
| Sources autorisées | Limitez les sources avec `allowSource`. |
| Taille | `Image.configure({ resize: false })` masque les poignées. Vous pouvez toujours redimensionner l’image avec `updateImage`. |
| Nombre de caractères | Les images et leur texte alternatif ne comptent pas dans la limite `maxLength`. Les caractères et les mots de chaque côté d’une image sont comptés séparément. |

# Titre {#heading}

Activez `Heading` et passez à `setHeading` un niveau de 1 à 6.

1. Dans « {{copy:headingSample}} », cliquez sur **{{copy:headingTwo}}** pour obtenir `{{copy:headingResult}}`.
2. Cliquez sur **{{copy:paragraph}}** pour revenir au paragraphe.

| Situation | Comportement |
| --- | --- |
| Format automatique | Tapez `#` ou `##` en début de paragraphe puis appuyez sur Espace pour obtenir un titre de niveau 1 ou 2. |
| Plusieurs blocs | La commande peut s’appliquer à plusieurs blocs. |
| Élément de liste | Un élément contenant uniquement du texte quitte la liste quand il devient un titre. Si l’élément contient un paragraphe, une sous-liste ou un tableau, il reste dans la liste. Seuls les blocs de texte sélectionnés changent. |

# Liste numérotée {#ordered-list}

Activez `OrderedList` et utilisez `toggleOrderedList` pour des étapes qui doivent rester dans l’ordre.

1. Sélectionnez les deux paragraphes et cliquez sur **{{copy:ordered}}**. Le résultat est un `<ol>` qui contient deux `<li>`.
2. Sélectionnez les deux éléments et cliquez à nouveau sur le même bouton pour rétablir les deux paragraphes.

| Situation | Comportement |
| --- | --- |
| Format automatique | Tapez `1.` en début de paragraphe puis appuyez sur Espace pour commencer une liste numérotée. |
| Élément de liste | Le curseur dans un seul élément cible cet élément. |
| Élément au milieu | Retirer la mise en forme d’un élément intermédiaire peut scinder la liste. |
| Listes imbriquées | Si vous sélectionnez un élément et ses sous-éléments, seul l’élément parent change de type de liste. La sous-liste conserve son type et son retrait. |

# Liste à puces {#unordered-list}

Activez `UnorderedList` et reliez le bouton à `toggleUnorderedList`.

1. Sélectionnez « {{copy:unorderedFirst}} » et « {{copy:unorderedSecond}} », puis cliquez sur **{{copy:unordered}}**. Le HTML contient un `<ul>` avec deux `<li>`.
2. Sélectionnez les deux éléments et cliquez à nouveau sur le même bouton pour rétablir les deux paragraphes.

| Situation | Comportement |
| --- | --- |
| Format automatique | Tapez `-` en début de paragraphe puis appuyez sur Espace pour commencer une liste à puces. |
| Changer de liste | Activez également `OrderedList` pour convertir les éléments sélectionnés entre les deux types de listes. |
| Listes imbriquées | Si vous sélectionnez un élément et ses sous-éléments, seul l’élément parent change de type de liste. La sous-liste conserve son type et son retrait. |

# Liste de tâches {#task-list}

`useEditor({ extensions: [TaskList] })`

1. Cochez **{{copy:buy}}**. Seule la première tâche est terminée.
2. Appuyez sur Entrée à la fin de **{{copy:wash}}**. Une nouvelle tâche non cochée apparaît.
3. Appuyez à nouveau sur Entrée dans la ligne vide pour revenir à un paragraphe.

| Action | Résultat |
| --- | --- |
| Clavier | `Mod+Enter` Changez l’état de la tâche courante avec la commande, la case ou le clavier. |
| `[ ]` / `[x]` | En début de ligne, tapez `[ ]` ou `[x]` puis une espace pour créer une tâche ouverte ou terminée. |
| Markdown | `- [ ] {{copy:buy}}` → `- [x] {{copy:buy}}` |
| Tâches numérotées | `TaskList` suffit pour conserver le numéro et la case cochée dans `1. [x] {{copy:buy}}`. |

# Tableau {#table}

Enregistrez `Table` et reliez le bouton de fusion à `useToolbarButton(editor, 'mergeCells')`. La sélection doit former un rectangle d’au moins deux cellules pour activer le bouton.

1. Faites glisser le pointeur de **{{copy:apple}}** à **{{copy:grapes}}** pour sélectionner les deux cellules. Cliquez sur **{{copy:mergeCells}}**. Les deux noms apparaissent sur deux lignes dans la même cellule.
2. Cliquez sur **{{copy:splitCell}}**. La ligne retrouve ses deux cellules.
3. Cliquez sur **{{copy:addRow}}**, puis **{{copy:addColumn}}**. Le tableau a trois lignes et trois colonnes.

| Action | Résultat |
| --- | --- |
| Clavier | Tab passe à la cellule suivante et Maj+Tab revient en arrière. Tab dans la dernière cellule ajoute une ligne. |
| Suppression partielle | Faites glisser le pointeur pour sélectionner une partie du tableau et du texte dans un paragraphe extérieur. La suppression efface le texte sélectionné et conserve les cellules. Cette règle ne s’applique pas si la sélection englobe tout le tableau. |
| Enregistrement | Enregistrez le HTML pour conserver les fusions. Markdown traite la première ligne comme en-tête et perd les fusions. |
| HTML | `rowspan` / `colspan` |

# Coloration syntaxique {#code-highlight}

Enregistrez seulement `CodeHighlight`. Cette extension inclut les [blocs de code](/yurich/features/code-block/) et la coloration syntaxique.

1. Cliquez sur **TypeScript**. Le paragraphe devient un bloc de code TypeScript.
2. Dans l’éditeur, `const`, `string` et `"{{copy:apple}}"` apparaissent dans des couleurs différentes.
3. Cliquez sur **{{copy:codeBlock}}**. Le même texte redevient un paragraphe ordinaire.

| Action | Résultat |
| --- | --- |
| Choix du langage | `setCodeLanguage` transforme les paragraphes sélectionnés en blocs de code et définit leur langage sans modifier le texte. |
| Langage | Le langage par défaut est JavaScript. Les langages inconnus restent sans coloration. |
| HTML | Les couleurs ne sont visibles que dans l’éditeur. Le HTML conserve le langage sans balises de couleur. |
| CSS | Sans CSS Custom Highlight, le code reste modifiable sans coloration. |

# Bloc de citation {#blockquote}

Activez `Blockquote` et appelez `toggleBlockquote` pour mettre les blocs en citation.

1. Placez le curseur dans le paragraphe et cliquez sur **{{copy:quote}}**. La sortie devient `{{copy:quoteResult}}`.
2. Cliquez de nouveau sur le même bouton pour retirer la mise en forme.

| Situation | Comportement |
| --- | --- |
| Format automatique | Tapez `>` en début de paragraphe puis appuyez sur Espace pour créer un bloc de citation. |
| Apparence | Définissez le style de la citation dans l’application. |
| Élément de liste | Un élément contenant uniquement du texte quitte la liste quand il devient une citation. Si l’élément contient un paragraphe, une sous-liste ou un tableau, il reste dans la liste. Seuls les blocs de texte sélectionnés changent. |

# Bloc de code {#code-block}

Activez `CodeBlock` et utilisez `toggleCodeBlock` pour créer un bloc `<pre>`.

1. Dans le paragraphe, cliquez sur **{{copy:codeBlock}}**. Vous obtenez `{{copy:codeBlockResult}}`.
2. Collez deux lignes de texte brut dans le bloc. Le saut de ligne est conservé.

| Situation | Comportement |
| --- | --- |
| Coloration | Pour colorer le code et enregistrer le langage, il suffit d’enregistrer [`CodeHighlight`](/yurich/features/code-highlight/). |
| Texte brut | Le collage de texte brut dans ce bloc conserve les retours à la ligne. |

# Alignement du texte {#text-align}

Activez `TextAlign` et connectez les boutons d’alignement à gauche, centré, à droite et justifié.

1. Dans le paragraphe, cliquez sur **{{copy:center}}**.
2. Cliquez sur **{{copy:left}}** pour réaligner le texte à gauche.

| Situation | Comportement |
| --- | --- |
| HTML / JSON | Le HTML contient `style="text-align: center"` et `attrs.textAlign` vaut `"center"` dans le JSON. |
| Plusieurs blocs | L’alignement s’applique aux blocs sélectionnés. |
| Réouverture | Activez aussi `TextAlign` au chargement du contenu enregistré. |

# Annuler et rétablir {#history}

L’historique est intégré. Utilisez `useCanUndo` et `useCanRedo` pour synchroniser les boutons.

1. Saisissez `!` en fin de phrase.
2. Cliquez sur **{{copy:undo}}**. Le `!` disparaît.
3. Cliquez sur **{{copy:redo}}** pour le faire réapparaître.

| Situation | Comportement |
| --- | --- |
| `Mod+Z` | La sélection est restaurée avec le contenu. |
| Limite d’historique | `historyLimit` vaut 100 par défaut. Cet exemple conserve 50 étapes. |
| Autre document | `setHTML(html, { history: false })` initialise un nouvel historique. |

# Collage et schéma {#clipboard}

Inscrivez les extensions des formats à conserver. Le collage filtre le HTML selon le schéma actif.

1. Copiez l’exemple ci-dessous et collez-le dans l’éditeur.
2. Le gras et le lien sont conservés. L’italique devient du texte simple.
<div class="clipboard-sample"><p data-clipboard-sample><strong>Texte en gras</strong> · <em>Texte en italique</em> · <a href="https://example.com/">Lien</a></p></div>

| Situation | Comportement |
| --- | --- |
| Texte enrichi | `Heading`, `Code` et `Link` sont activés. Copiez le titre de cette section jusqu’au lien des fonctionnalités ci-dessous. Le collage conserve le titre, le code en ligne et le lien. |
| Texte brut | Le texte brut est inséré tel quel. |
| `Italic` | Activez `Italic` pour garder l’italique. |

# Composition avec un IME {#ime}

Utilisez la saisie native du navigateur et observez le HTML via `onChange`.

1. Saisissez et validez « {{copy:imeSample}} » avec un IME coréen, puis vérifiez l’aperçu.
2. Vérifiez que « {{copy:imeSample}} » apparaît dans l’éditeur et la sortie HTML.

| Situation | Comportement |
| --- | --- |
| Pendant la composition | La normalisation est suspendue pendant la composition. |
| Aperçu | Placez l’aperçu hors de la zone d’édition. |
| Modification | Un appel à `setHTML` à chaque changement remplacerait le document. |

# Saisie automatique {#suggestion}

Enregistrez les extensions de `yurich/suggestion` et placez une seule `SuggestionList` à côté de `EditorContent`.

1. Tapez `@` et appuyez sur Entrée pour insérer `@{{copy:person}}`. Retour arrière efface toute la mention.
2. Tapez `/` au début de la ligne vide et choisissez **{{copy:headingTwo}}**. Le texte saisi devient un titre.
3. Après une espace, tapez `:` et sélectionnez 🎉 avec ↓ et Entrée ou en touchant la suggestion.

| Situation | Comportement |
| --- | --- |
| ↑ ↓ · Esc · IME | Naviguez avec ↑ et ↓. Échap ferme la liste sans effacer la saisie. La recherche attend la fin de la composition IME. |
| Nom | Dans un tableau, saisissez `@John` pour trouver et sélectionner `John Smith`. La première espace termine la recherche. |
| Recherche à distance | Transmettez le `signal` de `items(query, signal)` à `fetch`. La recherche continue pendant un nouveau rendu. Modifier la requête ou fermer la liste annule la demande en cours. |
| Liste sur mesure | Pour personnaliser la liste, remplacez `SuggestionList` par `useSuggestion(editor)`. Appliquez `listProps` à la liste et `getItemProps(i)` à chaque option. |
| Après la sélection | Emplacement de l’identifiant de la première mention dans un document vide `getJSON().content[0].content[0].marks[0].attrs['data-mention-id']` → `"42"`. Vérifiez les identifiants collés et les droits sur le serveur. |

# Exporter le HTML et le JSON {#html-and-json}

Utilisez `getHTML()` pour sauvegarder un document réutilisable et `getJSON()` pour obtenir des données structurées.

1. Cliquez sur **{{copy:export}}**.
2. Le callback reçoit le HTML et un JSON dont le nœud texte possède la marque `bold`.

| Situation | Comportement |
| --- | --- |
| JSON | Traitez le JSON comme immuable. |
| Réouverture | Lisez [Enregistrer et restaurer le HTML](/yurich/fr/#save-and-restore-html) pour le chargement. |

# État réactif dans React {#react-state}

Utilisez `useEditorState` pour suivre une valeur dérivée. Lisez-la à l’intérieur du sélecteur.

1. La longueur initiale de « {{copy:stateSample}} » est de {{copy:stateLength}}.
2. Appuyez sur Entrée à la fin du texte pour augmenter cette valeur de 1.

| Situation | Comportement |
| --- | --- |
| Nombre de caractères | `getCharacterCount()` et `maxLength` comptent de la même façon. `👍🏽`, `👨‍👩‍👧‍👦` et un saut de ligne comptent chacun pour un caractère. |
| Valeurs simples | Renvoyez une valeur primitive pour un indicateur simple. |
| Barre d’outils | Utilisez `useToolbarButton` pour les commandes et `useCanUndo` et `useCanRedo` pour l’historique. |
