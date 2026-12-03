# コマンドの実行と状態の購読 {#commands-and-state}

{{example:api-commands}}

`execute` は名前でコマンドを実行し、`isActive` は選択範囲の書式を確認します。インスタンスは変わらないため、ツールバーはフックで必要な値を購読します。`useEditorState` では可能ならプリミティブ値を返します。

[React の状態を連携](/yurich/features/react-state/)
