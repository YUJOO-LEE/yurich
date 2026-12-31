# 本文の編集 {#content}

カーソル位置に挿入するか、選択範囲を置き換えます。読み取り専用時と IME 変換中は編集できません。

{{member:insert-text}}

改行を保ってプレーンテキストを挿入します。HTML タグも文字として扱います。

{{example:insert-text}}

{{member:insert-html}}

貼り付けと同じ schema で HTML を処理して挿入します。例には `Bold` が必要です。

{{example:insert-html}}

{{member:replace-selection}}

選択範囲をテキストで置き換えます。空文字列なら削除し、カーソルだけなら変更しません。

| 引数 | 型 | 説明 |
| --- | --- | --- |
| `text` | `string` | 選択範囲に入れる文字列です。 |

{{example:replace-selection}}

{{member:get-text}}

書式を除き、ブロックの間と `<br>` を改行にします。

{{example:get-text}}

{{member:get-character-count}}

`getCharacterCount()` と `maxLength` の数え方は同じです。`👍🏽`、`👨‍👩‍👧‍👦`、改行はそれぞれ 1 文字です。

{{example:get-character-count}}

{{member:get-word-count}}

`Intl.Segmenter` の単語区間のうち、文字または数字を含むものを数えます。

{{example:get-word-count}}

{{member:is-empty}}

文字、画像、表、タスクがいずれもなければ `true` です。空行は空とみなし、スペースは文字として数えます。

{{example:is-empty}}

{{member:clear-content}}

本文を消去します。1 回の取り消しで元に戻せます。

{{example:clear-content}}

{{member:change}}

DOM の変更を実行して文書を正規化し、履歴に記録します。

{{example:change}}

[getHTML](/yurich/api/editor-instance/#get-html) · [setHTML](/yurich/api/editor-instance/#set-html) · [getJSON](/yurich/api/editor-instance/#get-json)
