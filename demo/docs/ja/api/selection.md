# 選択範囲 {#selection}

ダイアログを開く前に選択範囲を保存して、閉じた後に同じ位置で編集を続けます。

{{member:get-selection}}

カーソル位置または選択範囲を保存します。返されたオブジェクトをそのまま `restoreSelection()` に渡します。

| 戻り値 | 説明 |
| --- | --- |
| `EditorSelection` | 現在の範囲です。カーソルだけなら `collapsed` は `true` です。 |
| `null` | 範囲が外部にあるか IME 変換中です。 |

{{example:get-selection}}

{{member:restore-selection}}

フォーカスと選択の方向を復元します。成功時は `true`、文書の変更後や IME の変換中は `false` を返します。

| 引数 | 型 | 説明 |
| --- | --- | --- |
| `saved` | `EditorSelection \| null` | 同じエディターの `getSelection()` が返したオブジェクトです。`null` なら復元しません。 |

{{example:restore-selection}}

{{member:get-selected-text}}

選択したテキストを段落ごとに改行して返します。選択がなければ空文字列です。

{{example:get-selected-text}}

{{member:get-selection-rect}}

ビューポートを基準に位置とサイズを返します。範囲がなければ `null`、カーソルだけならサイズが 0 の場合があります。

{{example:get-selection-rect}}

{{member:focus}}

マウント済みの編集領域にフォーカスを移します。

{{example:focus}}

[replaceSelection](/yurich/api/content/#replace-selection)
