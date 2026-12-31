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

ツールバーボタン以外でも現在の書式を表示したい場合に、その状態を購読します。

{{example:use-is-active}}

{{member:use-toolbar-button}}

返されたプロパティを `<button>` に展開します。フックは `type="button"` を設定し、エディターが読み取り専用または未マウントのときはボタンを無効にします。選択範囲を維持し、エディターにフォーカスを移してからコマンドを実行します。

| コマンド | ボタンの動作 |
| --- | --- |
| `toggleBold`, `setHeading` | 現在の書式に合わせて `aria-pressed` を更新します。`mark()` や `block()` で作成したトグルでも同様です。 |
| `clearFormatting` | 範囲を選択すると有効になります。`pickImage` と同じく、単発の操作に `aria-pressed` は付きません。 |
| `removeLink` | カーソル位置または選択範囲にリンクがあるときに有効になります。 |
| `updateImage`, `removeImage` | 画像を選択すると有効になります。 |
| `mergeCells`, `splitCell` | 2 つ以上のセルを長方形に選ぶと結合でき、結合済みのセルは分割できます。 |

[カスタムボタン](/yurich/extensions/extension-object/)には `action` を渡し、必要に応じて `state` を追加します。両方とも同じエディターを受け取ります。`action` はフォーカスが戻った後に実行されます。

`state` が返す `disabled` でボタンを無効にし、`pressed` で `aria-pressed` を設定できます。単発の操作では `pressed` を省略します。フォーカスを自分で管理する場合は独自のハンドラーで `editor.execute()` を呼び出します。

{{example:use-toolbar-button}}

{{member:use-can-undo}}

取り消しが可能かどうかを購読します。

{{example:use-can-undo}}

{{member:use-can-redo}}

やり直しが可能かどうかを購読します。

{{example:use-can-redo}}

[React の状態を連携](/yurich/features/react-state/)
