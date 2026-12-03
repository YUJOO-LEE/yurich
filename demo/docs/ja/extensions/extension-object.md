# 拡張オブジェクトを定義する {#extension-object}

属性、複数のコマンド、独自の適用状態が必要な場合は `Extension` オブジェクトを使います。この例では数値の識別子を `<cite>` に保存します。

**@Ada** を選んで **{{copy:mention}}** を押します。HTML の出力に `<cite data-id="42">@Ada</cite>` が表示されます。

{{example:mention}}

`Mention` を拡張一覧に追加します。文字を選択し、`editor.execute('setMention', '42')` を呼び出します。結果は `editor.getHTML()` で確認し、`useIsActive(editor, 'mention')` でツールバーの状態を同期できます。

[拡張を確認する](/yurich/extensions/verify/)
