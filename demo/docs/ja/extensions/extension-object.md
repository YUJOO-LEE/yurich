# 拡張オブジェクトを定義する {#extension-object}

属性、複数のコマンド、独自の適用状態が必要な場合は `Extension` オブジェクトを使います。この例では数値の識別子を `<cite>` に保存します。

**{{copy:citationTitle}}** を選んで **{{copy:citation}}** を押します。HTML の出力に `<cite data-id="42">{{copy:citationTitle}}</cite>` が表示されます。 もう一度押すと作品名を残して書式だけを解除します。

{{example:citation}}

[`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) の第 3 引数でボタンの状態を指定します。文字を選択するとボタンが有効になります。作品名の書式が付いた箇所では、カーソルを置くだけでボタンが押された状態になり、書式を解除できます。

[拡張を確認する](/yurich/extensions/verify/)
