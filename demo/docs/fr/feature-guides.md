# Gras {#bold}

Ajoutez `Bold` à `extensions` et reliez le bouton à `toggleBold`. `useIsActive` indique l’état du format.

Sélectionnez « Yurich » et cliquez sur **{{copy:bold}}**. La sortie contient `<strong>Yurich</strong>`. Cliquez à nouveau pour retirer le gras. Tapez `**Yurich**` pour mettre `Yurich` en gras. Annulez la dernière action pour retrouver les astérisques.

Le raccourci est `Mod+B`. Placez le curseur, appuyez sur `Mod+B` et saisissez du texte pour l’écrire en gras. Appuyez de nouveau pour continuer sans gras. Le gras s’applique à toute la sélection si elle n’est formatée qu’en partie.

# Italique {#italic}

Activez `Italic` et reliez le bouton à `toggleItalic`. Conservez la sélection via `onMouseDown`.

Sélectionnez « Yurich » et cliquez sur **{{copy:italic}}** pour obtenir `<em>Yurich</em>`.

Placez le curseur et appuyez sur `Mod+I` pour écrire en italique. Appuyez de nouveau pour continuer sans italique. Une balise `<i>` à l’entrée est normalisée en `<em>`.

# Soulignement {#underline}

Activez `Underline` et appelez `toggleUnderline` depuis le bouton.

Sélectionnez « Yurich » et cliquez sur **{{copy:underline}}**. La sortie contient `<u>Yurich</u>`. Cliquez à nouveau pour retirer le soulignement.

Activez le format à la position du curseur pour l’appliquer au texte saisi ensuite. Le raccourci est `Mod+U`. Pour un texte qui ouvre une URL, utilisez `Link`.

# Texte barré {#strikethrough}

Activez `Strikethrough` et reliez le bouton à `toggleStrikethrough`.

Sélectionnez « Yurich » et cliquez sur **{{copy:strike}}**. La sortie contient `<s>Yurich</s>` et le texte reste dans le document.

Activez le format à la position du curseur pour l’appliquer au texte saisi ensuite. Le raccourci est `Mod+Shift+S`. Une balise `<del>` à l’entrée est normalisée en `<s>`.

# Code en ligne {#code}

Activez `Code` et utilisez `toggleCode` pour un extrait court dans un paragraphe.

Sélectionnez « fetch() » et cliquez sur **{{copy:inlineCode}}**. La sortie contient `<code>fetch()</code>`.

Activez le format à la position du curseur pour l’appliquer au texte saisi ensuite. Pour un extrait autonome avec des retours à la ligne, utilisez un [bloc de code](/yurich/fr/features/code-block/).

# Lien {#link}

Activez `Link` et appelez `editor.execute('setLink', { href })`. L’exemple conserve la sélection lors de la saisie de l’URL.

Sélectionnez « {{copy:demoLink}} », cliquez sur **{{copy:addLink}}** et saisissez `https://example.com`. Dans le lien, cliquez sur **{{copy:removeLink}}** pour le retirer.

Les préfixes autorisés sont `http://`, `https://` et `mailto:`. Sans sélection, l’URL devient le texte du lien. Avec `Link`, appuyez sur Espace ou Entrée après une URL, ou collez-la pour créer un lien. Collez une URL sur une sélection pour lier le texte sélectionné.

# Titre {#heading}

Activez `Heading` et passez à `setHeading` un niveau de 1 à 6.

Dans « {{copy:headingSample}} », cliquez sur **{{copy:headingTwo}}** pour obtenir `{{copy:headingResult}}`. Cliquez sur **{{copy:paragraph}}** pour revenir au paragraphe. Tapez `#` ou `##` en début de paragraphe puis appuyez sur Espace pour obtenir un titre de niveau 1 ou 2.

La commande peut s’appliquer à plusieurs blocs. Un élément de liste transformé en titre quitte la liste.

# Liste numérotée {#ordered-list}

Activez `OrderedList` et utilisez `toggleOrderedList` pour des étapes qui doivent rester dans l’ordre.

Sélectionnez les deux paragraphes et cliquez sur **{{copy:ordered}}**. Le résultat est un `<ol>` qui contient deux `<li>`. Tapez `1.` en début de paragraphe puis appuyez sur Espace pour commencer une liste numérotée.

Le curseur dans un seul élément cible cet élément. Retirer la mise en forme d’un élément intermédiaire peut scinder la liste.

# Liste à puces {#unordered-list}

Activez `UnorderedList` et reliez le bouton à `toggleUnorderedList`.

Sélectionnez « {{copy:unorderedFirst}} » et « {{copy:unorderedSecond}} », puis cliquez sur **{{copy:unordered}}**. Le HTML contient un `<ul>` avec deux `<li>`. Tapez `-` en début de paragraphe puis appuyez sur Espace pour commencer une liste à puces.

Activez également `OrderedList` pour convertir les éléments sélectionnés entre les deux types de listes.

# Bloc de citation {#blockquote}

Activez `Blockquote` et appelez `toggleBlockquote` pour mettre les blocs en citation.

Placez le curseur dans le paragraphe et cliquez sur **{{copy:quote}}**. La sortie devient `{{copy:quoteResult}}`. Tapez `>` en début de paragraphe puis appuyez sur Espace pour créer un bloc de citation.

Définissez le style de la citation dans l’application. Transformer un élément de liste en citation le retire de la liste.

# Bloc de code {#code-block}

Activez `CodeBlock` et utilisez `toggleCodeBlock` pour créer un bloc `<pre>`.

Dans le paragraphe, cliquez sur **{{copy:codeBlock}}**. Vous obtenez `{{copy:codeBlockResult}}`.

Le collage de texte brut dans ce bloc conserve les retours à la ligne. La coloration syntaxique peut être ajoutée par l’application.

# Alignement du texte {#text-align}

Activez `TextAlign` et connectez les boutons d’alignement à gauche, centré, à droite et justifié.

Dans le paragraphe, cliquez sur **{{copy:center}}**. Le HTML contient `style="text-align: center"` et `attrs.textAlign` vaut `"center"` dans le JSON.

L’alignement s’applique aux blocs sélectionnés. Activez aussi `TextAlign` au chargement du contenu enregistré.

# Annuler et rétablir {#history}

L’historique est intégré. Utilisez `useCanUndo` et `useCanRedo` pour synchroniser les boutons.

Modifiez le texte et cliquez sur **{{copy:undo}}**, puis sur **{{copy:redo}}**. La sélection est restaurée avec le contenu.

`historyLimit` vaut 100 par défaut. `setHTML(html, { history: false })` initialise un nouvel historique.

# Collage et schéma {#clipboard}

Inscrivez les extensions des formats à conserver. Le collage filtre le HTML selon le schéma actif.

Copiez l’exemple ci-dessous et collez-le dans l’éditeur. Le gras et le lien sont conservés. L’italique devient du texte simple.
<div class="clipboard-sample"><p data-clipboard-sample><strong>Texte en gras</strong> · <em>Texte en italique</em> · <a href="https://example.com/">Lien</a></p></div>

`Heading`, `Code` et `Link` sont activés. Copiez le titre de cette section jusqu’au lien des fonctionnalités ci-dessous. Le collage conserve le titre, le code en ligne et le lien. Le texte brut est inséré tel quel. Le dépôt par glisser-déposer est désactivé. Activez `Italic` pour garder l’italique.

# Composition avec un IME {#ime}

Utilisez la saisie native du navigateur et observez le HTML via `onChange`.

Saisissez et validez « 한글 » avec un IME coréen, puis vérifiez l’aperçu. La normalisation est suspendue pendant la composition.

Placez l’aperçu hors de la zone d’édition. Un appel à `setHTML` à chaque changement remplacerait le document.

# Exporter le HTML et le JSON {#html-and-json}

Utilisez `getHTML()` pour sauvegarder un document réutilisable et `getJSON()` pour obtenir des données structurées.

Cliquez sur **{{copy:export}}**. Le callback reçoit le HTML et un JSON dont le nœud texte possède la marque `bold`.

Traitez le JSON comme immuable. Lisez [Enregistrer et restaurer le HTML](/yurich/fr/#save-and-restore-html) pour le chargement.

# État réactif dans React {#react-state}

Utilisez `useEditorState` pour suivre une valeur dérivée. Lisez-la à l’intérieur du sélecteur.

La longueur initiale de « {{copy:stateSample}} » est de {{copy:stateLength}}. Appuyez sur Entrée à la fin du texte pour augmenter cette valeur de 1. `getCharacterCount()` et `maxLength` comptent de la même façon. `👍🏽`, `👨‍👩‍👧‍👦` et un saut de ligne comptent chacun pour un caractère.

Renvoyez une valeur primitive pour un indicateur simple. Les états de format et d’historique ont des hooks dédiés.
