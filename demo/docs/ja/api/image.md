# 画像 {#image}

`yurich/image` · [ガイド](/yurich/features/image/) · `Image` だけを登録した場合、どの方法で追加してもファイルは端末内に残ります。プレビューは HTML と JSON に含まれません。

{{member:image-configure}}

プレビューには `Image`、アップロードには下の `image` を登録します。`src` には認証情報を含まない HTTP(S) の絶対 URL を指定します。

| オプション | 型 | 説明 |
| --- | --- | --- |
| `resize?` | `boolean` | `true` · `Image.configure({ resize: false })` でハンドルを非表示にしても、`updateImage` でサイズを変更できます。 |
| `allowSource?` | `(url: URL) => boolean` | `allowSource` で画像の取得元を制限できます。 |
| `upload?` | `(files: File[], signal: AbortSignal) => Promise<(string \| ImageAttributes)[]>` | 1 枚でも配列で返します。各ファイルの URL または属性を入力順に並べます。 |
| `autoUpload?` | `boolean` | `upload` がある場合は既定で `true` です。送信時にまとめるには `false` にします。 |
| `onError?` | `(error: unknown, file: File) => void` | 失敗したファイルごとに通知します。 |

{{example:image-configure}}

{{member:image-commands}}

| コマンド | 値 | 説明 |
| --- | --- | --- |
| `pickImage` | — | ファイルを選ぶ |
| `uploadImage` | `File \| File[] \| FileList` | ローカルファイルを追加 |
| `insertImage` | `ImageAttributes` | URL から挿入 |
| `updateImage` | `ImageUpdate` | 選択した画像を編集 |
| `removeImage` | — | 選択した画像を削除 |

[`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) で `updateImage` と `removeImage` を設定すると、画像を選択したときだけボタンが有効になります。

サイズはピクセル単位の正の整数です。`updateImage` は省略した値を保持し、`null` で自動サイズに戻します。`removeImage` は文書からだけ削除します。

{{example:image-commands}}

{{member:upload-pending}}

`autoUpload: false` を設定し、保存時に `Image.uploadPending(editor)` を呼び出します。残りのファイルをまとめて `upload(files, signal)` に渡します。削除した写真と URL がある画像は除外されます。 進行中の送信も待ちます。失敗したら下書きを保持し、再試行してから保存します。

{{example:upload-pending}}

`signal` を `fetch` に渡すと、同じ写真の最後の 1 枚を削除したときにリクエスト全体が中止されます。一緒に送っていたほかの写真は再送できます。

[Image](/yurich/features/image/) · [getHTML()](/yurich/api/editor-instance/#get-html)
