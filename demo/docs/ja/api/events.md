# イベント {#events}

本文の変更を HTML や JSON で受け取るほか、選択範囲や履歴の変更も購読できます。

{{member:on-change}}

`useEditor` に渡すとフレームごとに最大 1 回 HTML を受け取ります。`history: false` では同じ HTML でも通知される場合があります。

{{example:on-change}}

{{member:on-change-json}}

フレームごとに最大 1 回 JSON を受け取ります。最上位のブロックは `doc.content` にあります。

{{example:on-change-json}}

{{member:subscribe}}

本文、選択範囲、編集モード、履歴の変更を購読します。戻り値の関数で購読を解除します。

{{example:subscribe}}

{{member:revision}}

選択だけの変更も含め、購読者への通知ごとに増加します。

{{example:revision}}
