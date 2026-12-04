## クイックスタート {#quick-start}

React 18 以降のプロジェクトに Yurich をインストールし、サンプルコンポーネントを描画します。

```sh
npm install yurich
```

{{example:quick-start}}

文字を選択し、macOS では `Cmd+B`、Windows と Linux では `Ctrl+B` を押すと太字になります。[太字ボタンを追加する](/yurich/features/bold/)。

## HTML の送信と下書きの復元 {#save-and-restore-html}

フォームの送信時は `getHTML()` でエディターの内容を読み取ります。保存した下書きの編集を再開するには、`setHTML()` で読み込みます。

### フォームから HTML を送信する {#submit-html}

**{{articleSelection}}** を選択し、**{{articleBold}}**、**{{articleSubmit}}** の順に押します。**{{articleOutput}}** で、`onSave` に渡された HTML に `<strong>{{articleSelection}}</strong>` が含まれていることを確認します。

[記事フォームのサンプルを実行すると]({{articleExampleUrl}})、書式の適用、HTML の送信、下書きの復元をまとめて試せます。

{{example:article}}

### 保存した下書きの編集を再開する {#restore-a-draft}

下書きを編集して **{{draftSave}}** を押し、**{{draftSavedHTML}}** で保存した内容を確認します。もう一度編集してから **{{draftRestore}}** を押すと、最後に保存した内容に戻ります。 **{{draftRemove}}** を押すと、保存した内容が削除され、編集中のテキストは残ります。

{{example:persistence}}

- 保存時に `getHTML()` で現在の文書を読み取ります。この例ではブラウザーに下書きを 1 件保存します。同じ流れで API に保存することもできます。
- `initialValue` はエディターの作成時に読み込まれます。マウント後に下書きを読み込んだり文書を切り替えたりするときは `setHTML` を使います。
- `{ history: false }` で復元すると取り消し履歴がリセットされます。省略すると文書の置き換え自体を取り消せます。
- 同じ HTML を復元しても `onChange` が呼ばれる場合があります。保存と読み込みを別の操作にし、変更コールバックから内容を書き戻すのは避けてください。
