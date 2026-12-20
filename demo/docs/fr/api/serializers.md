# Sérialisation {#serializers}

Appliquez le schéma des extensions au contenu d’un élément HTML externe.

{{member:to-html}}

Renvoie le HTML interne filtré. `Bold` remplace `<b>` par `<strong>`.

{{example:to-html}}

{{member:to-json}}

Renvoie l’arbre du document. Les blocs de premier niveau sont dans `doc.content`. Ne modifiez pas le résultat.

{{example:to-json}}

[Sortie HTML et JSON](/yurich/features/html-and-json/) · [Champs des extensions](/yurich/extensions/reference/)
