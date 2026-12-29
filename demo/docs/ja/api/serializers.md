# シリアライザー {#serializers}

外部の HTML 要素にも拡張の schema を適用します。

{{member:to-html}}

要素の中身を整えた HTML で返します。`Bold` は `<b>` を `<strong>` に変換します。

{{example:to-html}}

{{member:to-json}}

要素の中身を文書ツリーで返します。`doc.content` に最上位のブロックがあります。戻り値は変更しないでください。

{{example:to-json}}

{{member:document-json}}

`Bold` で `<p><strong>Yurich</strong></p>` を読むと、最初の段落のテキストノードに `bold` が付きます。

{{example:document-json}}

[HTML と JSON の出力](/yurich/features/html-and-json/) · [拡張のフィールド](/yurich/extensions/reference/)
