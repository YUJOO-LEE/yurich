# React フック {#use-editor}

React コンポーネントのトップレベルでフックを呼び出します。`useToolbarButton` は `yurich/toolbar` から、ほかのフックは `yurich` からインポートします。

{{member:use-editor-hook}}

コンポーネントの生存期間中は同じインスタンスを返します。

| オプション | 型 | 説明 |
| --- | --- | --- |
| `extensions` | `Extension[]` | 登録する拡張の一覧です。必須です。 |
| `initialValue?` | `string` | 初回だけ読み込む HTML です。 |
| [`readOnly?`](/yurich/api/editor-instance/#set-editable) | `boolean` | 編集を無効にします。変更も反映します。 (既定値 `false`) |
| `inputRules?` | `boolean` | 入力時に登録済みの書式を自動で適用します。`inputRules: false` にしてもコマンドは使えます。 (既定値 `true`) |
| `autoLink?` | `boolean` | `Link` を登録すると、URL の後にスペースか Enter を入力したときや、URL を貼り付けたときにリンクになります。選択範囲に URL を貼り付けると、選択した文字列にリンクが付きます。 (`true`) |
| [`maxLength?`](/yurich/api/content/#get-character-count) | `number` | 文字数の上限です。既定では無制限です。貼り付け時には上限に収まる分だけ挿入します。 |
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

{{member:use-toolbar-button}}

返されたプロパティを `<button>` に展開します。フックは `type="button"` を設定し、エディターが読み取り専用または未マウントのときはボタンを無効にします。選択範囲を維持し、エディターにフォーカスを移してからコマンドを実行します。

コマンド名を渡すと `aria-pressed` も更新します。単発の操作には、フォーカスを受けたエディターを引数に取るコールバックを渡します。フォーカスを自分で制御する場合は、独自のイベントハンドラーで `editor.execute()` を呼び出します。

{{example:use-toolbar-button}}

{{member:use-can-undo}}

取り消しが可能かどうかを購読します。

{{example:use-can-undo}}

{{member:use-can-redo}}

やり直しが可能かどうかを購読します。

{{example:use-can-redo}}

[React の状態を連携](/yurich/features/react-state/)
