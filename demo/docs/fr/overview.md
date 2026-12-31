# À propos de Yurich {#overview}

Yurich est un éditeur de texte enrichi pour les articles, commentaires et formulaires en React. Choisissez les formats, créez votre barre d’outils et enregistrez le contenu en HTML.

## Créez la barre d’outils adaptée à votre écran {#highlights}

Dans une application React 18 ou ultérieure, lancez `npm install yurich`. Yurich utilise les paquets `react` et `react-dom` déjà installés et n’ajoute aucune bibliothèque d’exécution.

Pour un commentaire, enregistrez `Bold` et `Link` puis reliez-les à vos boutons. L’application choisit les commandes et les styles. [Essayer le bouton Gras](/yurich/features/bold/)

## Que devient le texte saisi ? {#core}

### Enregistrez le HTML que vous éditez

Le navigateur modifie directement le HTML dans l’élément `contentEditable`. Yurich lit la sélection avec la Selection API et applique le format. Ce HTML est le document. Lisez-le avec `getHTML()` lors de l’envoi du formulaire. Les commandes de mise en forme modifient directement le DOM, sans appeler `document.execCommand`. [Enregistrer le HTML du formulaire](/yurich/#submit-html)

### Choisissez les formats conservés au collage

Les extensions actives définissent le HTML autorisé. Avec `Bold` seul, un titre collé devient un paragraphe et le gras reste. Les mêmes règles valent au chargement d’un brouillon et à l’export HTML assaini. [Coller du texte mis en forme](/yurich/features/clipboard/)

### Prévoyez le clavier et la composition de texte

L’éditeur expose une zone de texte multiligne accessible et les raccourcis des extensions. Nommez le champ avec `ariaLabel`. Le hook de la barre d’outils définit `aria-pressed` pour les boutons à bascule. Yurich attend la fin de la composition IME avant de normaliser le bloc. [Voir le comportement de l’IME](/yurich/features/ime/)

## Comment fonctionne le bouton Gras {#architecture}

Enregistrer `Bold` active la commande `toggleBold` et autorise la balise `<strong>` dans le document.

1. **Application React** La barre d’outils appelle `toggleBold`.
2. **Moteur Yurich** La commande lit la sélection et applique la mise en gras.
3. **DOM éditable** Le texte sélectionné est entouré d’une balise `<strong>`.

| Avant | Après |
| --- | --- |
| `<p>Bonjour Yurich</p>` | `<p>Bonjour <strong>Yurich</strong></p>` |

Yurich conserve la modification et la sélection dans l’historique. La barre d’outils peut appeler `useToolbarButton` pour savoir si le texte sélectionné est en gras.

## Exemples d’utilisation {#design}

### Formulaire de publication

Déclarez `Bold` et `Link` pour le corps de l’article. Au moment de l’envoi, lisez le HTML avec `getHTML()` et transmettez-le à l’API avec les autres champs. [Essayer le formulaire](/yurich/#submit-html).

### Encadré dans un outil de publication

Déclarez un bloc `aside` avec `block()` et reliez la commande à un bouton. L’encadré est conservé après l’enregistrement et la réouverture du document. [Créer une extension](/yurich/extensions/block/).

## Quand l’utiliser {#fit}

Yurich s’intègre aux formulaires, champs de commentaire et outils de publication qui ont leur propre interface. L’édition a besoin d’un DOM monté dans le navigateur. L’application gère le stockage et la synchronisation.

[Référence de l’API](/yurich/api/)
