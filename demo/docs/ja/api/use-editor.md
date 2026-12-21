# React フック {#use-editor}

`yurich` からインポートし、React コンポーネントのトップレベルで呼び出します。

{{member:use-editor-hook}}

コンポーネントの生存期間中は同じインスタンスを返します。

| オプション | 型 | 説明 |
| --- | --- | --- |
| `extensions` | `Extension[]` | 登録する拡張の一覧です。必須です。 |
| `initialValue?` | `string` | 初回だけ読み込む HTML です。 |
| [`readOnly?`](/yurich/api/editor-instance/#set-editable) | `boolean` | 編集を無効にします。変更も反映します。 (既定値 `false`) |
| [`onChange?`](/yurich/api/events/#on-change) | `(html: string) => void` | 変更後の HTML を受け取ります。 |
| [`onChangeJSON?`](/yurich/api/events/#on-change-json) | `(json: DocumentJSON) => void` | 変更後の文書ツリーを受け取ります。 |
| `sanitize?` | `boolean` | 出力 HTML をフィルターします。 (既定値 `true`) |
| `historyLimit?` | `number` | 取り消し可能な最大回数です。 (既定値 `100`) |
| [`markdown?`](/yurich/api/editor-instance/#get-markdown) | `typeof Markdown` | Markdown の入出力を有効にします。 |

{{example:use-editor-hook}}

{{member:use-editor-context}}

最も近い `EditorProvider` のエディターを返します。外側ではエラーになります。

{{example:use-editor-context}}

{{member:use-editor-state}}

選んだ値が変わると再レンダリングします。毎回新しいオブジェクトを返すと余分な描画が発生します。

{{example:use-editor-state}}

{{member:use-is-active}}

書式やコマンドの有効状態を購読してボタンに反映します。

{{example:use-is-active}}

{{member:use-can-undo}}

取り消しが可能かどうかを購読します。

{{example:use-can-undo}}

{{member:use-can-redo}}

やり直しが可能かどうかを購読します。

{{example:use-can-redo}}

[React の状態を連携](/yurich/features/react-state/)
