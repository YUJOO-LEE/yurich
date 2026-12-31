# Images {#image}

`yurich/image` · [Guide](/yurich/features/image/) · Avec `Image` seul, les fichiers sélectionnés, collés ou déposés restent sur votre appareil. Les aperçus locaux sont exclus du HTML et du JSON.

{{member:image-configure}}

Enregistrez `Image` pour un aperçu local ou `image` ci-dessous pour l’envoi. `src` doit être une URL HTTP(S) absolue sans identifiants.

| Option | Type | Description |
| --- | --- | --- |
| `resize?` | `boolean` | `true` · `Image.configure({ resize: false })` masque les poignées. Vous pouvez toujours redimensionner l’image avec `updateImage`. |
| `allowSource?` | `(url: URL) => boolean` | Limitez les sources avec `allowSource`. |
| `upload?` | `(files: File[], signal: AbortSignal) => Promise<(string \| ImageAttributes)[]>` | Renvoyez un tableau dans l’ordre des fichiers, avec une URL ou un objet par fichier, même pour un seul fichier. |
| `autoUpload?` | `boolean` | Par défaut `true` avec `upload`. Utilisez `false` pour attendre l’envoi du formulaire. |
| `onError?` | `(error: unknown, file: File) => void` | Signale les erreurs par fichier. |

{{example:image-configure}}

{{member:image-commands}}

| Commande | Valeur | Description |
| --- | --- | --- |
| `pickImage` | — | Choisir des fichiers |
| `uploadImage` | `File \| File[] \| FileList` | Ajouter des fichiers locaux |
| `insertImage` | `ImageAttributes` | Insérer par URL |
| `updateImage` | `ImageUpdate` | Modifier l’image sélectionnée |
| `removeImage` | — | Retirer l’image sélectionnée |

Avec [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button), les boutons `updateImage` et `removeImage` sont disponibles uniquement si une image est sélectionnée.

Les dimensions sont des entiers positifs en pixels. `updateImage` conserve les champs omis et `null` rétablit une taille automatique. `removeImage` ne supprime l’image que du document.

{{example:image-commands}}

{{member:upload-pending}}

Avec `autoUpload: false`, appelez `Image.uploadPending(editor)` à l’enregistrement. `upload(files, signal)` reçoit les fichiers restants en un seul appel. Les photos supprimées et les images ayant déjà une URL sont ignorées. Attend aussi les envois en cours. En cas d’échec, gardez le brouillon ouvert et réessayez avant d’enregistrer.

{{example:upload-pending}}

Transmettez `signal` à `fetch`. Supprimer la dernière copie d’une photo annule toute la requête. Vous pouvez renvoyer les autres photos.

[Image](/yurich/features/image/) · [getHTML()](/yurich/api/editor-instance/#get-html)
