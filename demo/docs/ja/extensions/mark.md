# インライン書式を作る {#mark}

`mark()` は文章の一部に書式を適用します。**Yurich** を選び、**{{copy:highlight}}** を押すと、選択した単語が `<mark>` で囲まれます。

{{example:custom-mark}}

## 結果を確認する {#result}

`editor.getHTML()` が返す HTML では、**Yurich** だけが `<mark>` で囲まれます。

```html
{{copy:highlightResult}}
```

以下は `editor.getJSON()` が返す文書ツリーのうち、**Yurich** に対応するテキストノードです。`marks` の `highlight` は、`mark()` で登録した書式名です。

```json
{
  "type": "text",
  "text": "Yurich",
  "marks": [{ "type": "highlight" }]
}
```

タグ名は小文字で指定します。`mark()` の `aliases` で同等の入力タグを受け付けられます。

[拡張を確認する](/yurich/extensions/verify/)
