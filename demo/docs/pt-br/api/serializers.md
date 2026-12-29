# Serializadores {#serializers}

Aplique o esquema das extensões ao conteúdo de um elemento HTML externo.

{{member:to-html}}

Retorna o HTML interno filtrado. `Bold` converte `<b>` em `<strong>`.

{{example:to-html}}

{{member:to-json}}

Retorna a árvore do documento com os blocos de primeiro nível em `doc.content`. Não modifique o resultado.

{{example:to-json}}

{{member:document-json}}

Com `Bold`, o nó de texto do primeiro parágrafo de `<p><strong>Yurich</strong></p>` tem a marca `bold`.

{{example:document-json}}

[Saída HTML e JSON](/yurich/features/html-and-json/) · [Campos de extensões](/yurich/extensions/reference/)
