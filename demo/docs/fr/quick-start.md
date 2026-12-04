## Démarrage rapide {#quick-start}

Installez Yurich dans une application React 18 ou ultérieure, puis affichez le composant de l’exemple.

```sh
npm install yurich
```

{{example:quick-start}}

Sélectionnez du texte et appuyez sur `Cmd+B` sur macOS ou `Ctrl+B` sur Windows et Linux. [Ajouter un bouton de mise en gras](/yurich/features/bold/).

## Envoyer le HTML et restaurer un brouillon {#save-and-restore-html}

À l’envoi d’un formulaire, lisez le contenu de l’éditeur avec `getHTML()`. Pour reprendre un brouillon enregistré, chargez-le dans l’éditeur avec `setHTML()`.

### Envoyer le HTML via un formulaire {#submit-html}

Sélectionnez **{{articleSelection}}**, cliquez sur **{{articleBold}}**, puis sur **{{articleSubmit}}**. Dans **{{articleOutput}}**, repérez `<strong>{{articleSelection}}</strong>` dans le HTML transmis à `onSave`.

[Exécutez l’exemple autonome de formulaire d’article]({{articleExampleUrl}}) pour essayer la mise en forme, l’envoi du HTML et la restauration d’un brouillon.

{{example:article}}

### Reprendre un brouillon enregistré {#restore-a-draft}

Modifiez le brouillon, puis cliquez sur **{{draftSave}}**. Vérifiez le contenu sous **{{draftSavedHTML}}** et modifiez de nouveau le texte. Cliquez sur **{{draftRestore}}** pour retrouver la dernière version enregistrée. Cliquez sur **{{draftRemove}}** pour supprimer la copie enregistrée. Le texte en cours de modification reste dans l’éditeur.

{{example:persistence}}

- Lisez le document avec `getHTML()` lors de l’enregistrement. Cet exemple conserve un brouillon dans le navigateur. Le même principe fonctionne avec une API.
- `initialValue` est lu à la création de l’éditeur. Utilisez `setHTML` pour charger un brouillon après le montage ou changer de document.
- Avec `{ history: false }`, la restauration réinitialise l’historique. Sans cette option, le remplacement du document peut être annulé.
- Restaurer un HTML identique peut appeler `onChange`. Séparez les opérations de chargement et d’enregistrement. Évitez de réécrire dans l’éditeur depuis le callback.
