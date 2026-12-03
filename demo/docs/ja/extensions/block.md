# カスタムブロックを作る {#block}

`block()` は段落全体の書式を変えます。段落にカーソルを置いて **{{copy:callout}}** を押すと、段落が `<aside>` ブロックになります。

{{example:custom-block}}

## 結果を確認する {#result}

`editor.getHTML()` が返す HTML では、段落全体が `<aside>` ブロックになります。

```html
{{copy:calloutResult}}
```

以下は `editor.getJSON()` が返す文書の最初のブロックです。`type` の `callout` は、`block()` で登録した名前です。

```json
{
  "type": "callout",
  "content": [
    { "type": "text", "text": {{js:calloutSample}} }
  ]
}
```

[拡張を確認する](/yurich/extensions/verify/)
