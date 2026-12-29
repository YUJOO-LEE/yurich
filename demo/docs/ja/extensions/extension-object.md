# 拡張オブジェクトを定義する {#extension-object}

属性、複数のコマンド、独自の適用状態が必要な場合は `Extension` オブジェクトを使います。この例では数値の識別子を `<cite>` に保存します。

**{{copy:citationTitle}}** を選んで **{{copy:citation}}** を押します。HTML の出力に `<cite data-id="42">{{copy:citationTitle}}</cite>` が表示されます。 もう一度押すと作品名を残して書式だけを解除します。

{{example:citation}}

`Citation` を拡張一覧に追加します。文字を選択し、`editor.execute('setCitation', '42')` を呼び出します。結果は `editor.getHTML()` で確認し、`useIsActive(editor, 'citation')` でツールバーの状態を同期できます。

[拡張を確認する](/yurich/extensions/verify/)
