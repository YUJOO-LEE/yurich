# 書式 {#commands-and-state}

拡張のコマンドを実行し、選択範囲の書式を確認します。

{{member:execute}}

名前でコマンドを実行します。不明なコマンド名はエラーになります。例には `Bold` と `Heading` が必要です。

| 引数 | 型 | 説明 |
| --- | --- | --- |
| `command` | `string` | 実行するコマンド名です。 |
| `value?` | `unknown` | コマンドに渡す値です。 |

{{example:execute}}

[`Mention`](/yurich/api/suggestion/#insert-mention) (`yurich/suggestion` v0.6+) · `editor.execute('insertMention', { id: '42', label: '{{copy:person}}' })` → `@{{copy:person}}`

{{member:clear-formatting}}

選択したテキストとブロック構造を保ち、リンクなどのインライン書式を解除します。同名の登録済みコマンドが優先されます。

{{example:clear-formatting}}

{{member:is-active}}

指定したコマンドや拡張が有効かを調べます。React のボタンには [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) を使います。状態だけを購読する場合は [`useIsActive`](/yurich/api/use-editor/#use-is-active) を使います。

{{example:is-active}}

{{member:toggle-mark}}

選択全体にマークがあれば解除し、それ以外は適用します。カーソルだけなら次の入力に適用します。

{{example:toggle-mark}}

{{member:set-mark}}

属性を検証してマークを適用または更新します。カーソルだけなら `text` を挿入してマークを付けます。

{{example:set-mark}}

{{member:remove-mark}}

選択範囲のマークを外します。カーソルだけならその位置を囲むマーク全体を外します。

{{example:remove-mark}}

{{member:is-mark-active}}

選択全体または入力位置にマークがあるかを調べます。

{{example:is-mark-active}}

{{member:set-block}}

選択ブロックを登録済みのタグに変換します。段落には `p` を使います。

{{example:set-block}}

{{member:toggle-block}}

すべてが指定の書式なら段落に戻し、それ以外はタグを適用します。

{{example:toggle-block}}

{{member:is-block-active}}

選択したすべてのブロックが指定の形式かを調べます。

{{example:is-block-active}}

{{member:toggle-list}}

番号付きリスト `ol` または箇条書き `ul` を切り替えます。 親項目と子項目をまとめて選択してリストの種類を変更すると、親項目だけが変わります。子リストの種類とインデントはそのままです。

[`TaskList`](/yurich/api/task-list/) · `editor.toggleList('task')` · `editor.isListActive('task')`

{{example:toggle-list}}

{{member:is-list-active}}

選択したすべての項目が指定のリスト形式かを調べます。 親子を一緒に選択した場合は親のリストの種類で判定します。

{{example:is-list-active}}

{{member:set-block-style}}

`blockStyles` で許可したプロパティと値を適用します。

{{example:set-block-style}}

{{member:get-block-style}}

最初の選択ブロックのインラインスタイルを返します。未設定なら `null` です。

{{example:get-block-style}}

[React の状態を連携](/yurich/features/react-state/)

[useToolbarButton](/yurich/api/use-editor/#use-toolbar-button) · [useEditorState](/yurich/api/use-editor/#use-editor-state) · [useIsActive](/yurich/api/use-editor/#use-is-active)
