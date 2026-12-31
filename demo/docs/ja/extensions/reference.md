# 拡張フィールドのリファレンス {#reference}

`Extension` オブジェクトを定義するフィールドです。属性の検証やコマンドを登録する例は[拡張オブジェクトを定義する](/yurich/extensions/extension-object/)で確認できます。

| フィールド | 用途 |
| --- | --- |
| `name` | 一意の拡張名 |
| `marks` | インラインタグ、JSON のタイプ、別名、属性ルール |
| `blocks` | ブロックタグ、JSON のタイプ、別名、固定 JSON 属性 |
| `blockStyles` | ブロックに許可する CSS プロパティと値 |
| `commands` | コマンド名をエディターと値を受け取る関数に対応づける |
| `keyboardShortcuts` | キーの組み合わせをコマンドに対応づける |
| `isActive` | 現在の書式の適用状態を返します。カスタムのトグルをコマンド名で設定すると、`useToolbarButton` はこの値を `aria-pressed` に使います。 |

属性ルールは保持する値または `null` を返します。`setMark`、`setBlock`、`setBlockStyle` などの公開メソッドを使えます。DOM を直接編集する場合は [`editor.change(edit)`](/yurich/api/content/#change) で囲み、正規化と履歴への記録を行います。全メソッドは[拡張 API](/yurich/api/commands-and-state/)を参照してください。

[mark(), block(), Extension](/yurich/api/extensions/)
