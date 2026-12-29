# エディター {#editor-instance}

`useEditor()` が返すインスタンスで編集モードを切り替え、文書全体を読み書きします。

{{member:is-editable}}

編集可能なら `true` です。ツールバーでは [useEditorState](/yurich/api/use-editor/#use-editor-state) で変更を購読します。

{{example:is-editable}}

{{member:set-editable}}

`false` にすると入力、貼り付け、コマンド、取り消し、やり直しを停止します。選択、コピー、文書の読み込みは可能で、履歴も残ります。

`useEditor` に `readOnly` も指定した場合、同じ値で再レンダリングしても `setEditable()` で設定したモードは維持されます。`readOnly` の値を変更すると、新しい値が反映されます。

{{example:set-editable}}

{{member:el}}

編集領域の DOM 要素です。初回マウントまでは `null` です。

{{example:el}}

{{member:extensions}}

登録した拡張の一覧です。各拡張の `name` で名前を確認できます。

{{example:extensions}}

{{member:get-html}}

文書を HTML で返します。既定では schema が許可するタグと属性だけを残します。

{{example:get-html}}

{{member:set-html}}

文書全体を置き換えます。初回マウント前に呼ぶと初期値を設定できます。

| 引数 | 型 | 説明 |
| --- | --- | --- |
| `html` | `string` | 新しい文書の HTML です。 |
| `options.history?` | `boolean` | 既定の `true` では置き換えを 1 回の操作として記録します。`false` なら履歴を消去します。 |

{{example:set-html}}

{{member:get-json}}

文書ツリーを返します。最上位のブロックは `doc.content` にあります。戻り値は変更しないでください。

{{example:get-json}}

[DocumentJSON, NodeJSON, MarkJSON](/yurich/api/serializers/#document-json)

{{member:get-markdown}}

`yurich/markdown` の `Markdown` を `useEditor` に登録して Markdown を取得します。

{{example:get-markdown}}

{{member:set-markdown}}

`Markdown` が有効な場合に文書全体を置き換えます。例の太字には `Bold` も必要です。

| 引数 | 型 | 説明 |
| --- | --- | --- |
| `source` | `string` | 新しい文書の Markdown です。 |
| `options.history?` | `boolean` | 既定の `true` では置き換えを 1 回の操作として記録します。`false` なら履歴を消去します。 |

{{example:set-markdown}}

[HTML の送信と復元](/yurich/#save-and-restore-html) · [編集と履歴](/yurich/features/history/)

{{member:set-options}}

渡した設定だけを更新します。文書を置き換えるには `setHTML()` を使います。 `initialValue` と `historyLimit` は作成時に指定します。

{{example:set-options}}

[EditorOptions](/yurich/api/use-editor/#use-editor-hook)

{{member:mount}}

React では `EditorContent` と `useEditor` が処理します。独自のホストに接続する場合のみ直接呼び出します。 編集要素を `host` に追加します。

{{member:unmount}}

編集要素を取り外し、再接続用に本文と履歴を保持します。

{{member:destroy}}

保留中の通知を中止し、アップロード用のリソースを解放します。`useEditor` が終了処理で呼び出します。
