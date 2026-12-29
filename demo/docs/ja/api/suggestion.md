# 入力候補 {#suggestion}

`yurich/suggestion` (v0.6+) · [ガイド](/yurich/features/suggestion/) · エディターごとに `SuggestionList` と `useSuggestion(editor)` のどちらか一方を使います。

{{member:mention}}

`Mention` の登録だけで直接挿入できます。`@` で検索するには `configure` に `items` を渡します。

| フィールド | 型 | 説明 |
| --- | --- | --- |
| `id` | `string \| number` | 空白以外の文字を含む文字列か有限の数値。 |
| `label` | `string` | 先頭の `@` を除いた名前。 |

{{example:mention}}

{{member:insert-mention}}

カーソル位置に名前を挿入します。貼り付けた ID と権限はサーバーで確認します。 HTML と JSON には ID が文字列で保存されます。Markdown には表示名だけが残ります。

{{example:insert-mention}}

{{member:suggestion-items}}

配列では `label` を大文字と小文字を区別せず部分一致で検索します。関数は開始記号を除いた検索語を受け取り、表示する結果を返します。`signal` を `fetch` に渡すと古いリクエストを中止できます。

{{example:suggestion-items}}

{{member:slash-commands}}

行頭の `/` で実行できるコマンドだけを表示します。配列を渡し、各コマンドの拡張も登録します。

{{example:slash-commands}}

{{member:suggestion-options}}

開始記号は空白を含まない空でない文字列です。最初の空白で検索を終了します。選択すると開始記号と検索語を削除してから `onSelect` を呼びます。

{{example:custom-trigger}}

{{member:suggestion-list}}

結果がある場合だけボタンを表示します。`ariaLabel` の既定値は開始記号です。

| フィールド | 型 | 説明 |
| --- | --- | --- |
| `editor` | `EditorInstance` | `useEditor()` |
| `className?` | `string` | CSS |
| `ariaLabel?` | `string` | `aria-label` |

{{member:use-suggestion}}

閉じているときは `null` を返します。独自のリストに次の属性を展開するとフォーカスとキー操作が保たれます。

| 戻り値 | 型 | 説明 |
| --- | --- | --- |
| `trigger`, `query` | `string` | `@John` → `@`, `John` |
| `items` | `readonly SuggestionItem[]` | 現在の候補 |
| `activeIndex` | `number` | 選択中の位置、0 始まり |
| `loading` | `boolean` | 応答待ち |
| `error?` | `unknown` | 検索エラー |
| `select` | `(index: number) => void` | 候補を確定 |
| `close` | `() => void` | 入力を残して閉じる |
| `listProps` | `object` | `role="listbox"`, `id`, `aria-busy` |
| `getItemProps` | `(index: number) => object` | `role="option"`, `id`, `tabIndex`, `aria-selected`, `onMouseDown`, `onClick` |

{{example:use-suggestion}}

[入力候補](/yurich/features/suggestion/) · [getSelectionRect()](/yurich/api/selection/#get-selection-rect)
