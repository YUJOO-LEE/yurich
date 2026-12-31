# 太字 {#bold}

`Bold` を `extensions` に追加し、`useToolbarButton(editor, 'toggleBold')` でボタンに接続します。フックが選択範囲を維持し、ボタンの押下状態を更新します。

1. 「Yurich」を選択して **{{copy:bold}}** を押すと `<strong>Yurich</strong>` になります。
2. 再度押すと解除できます。

| 操作・設定 | 動作 |
| --- | --- |
| ショートカット | カーソル位置で `Mod+B` を押して入力すると、新しい文字が太字になります。もう一度押すと太字を解除できます。 |
| 一部だけ太字 | 選択範囲の一部が太字なら、範囲全体が太字になります。 |
| 自動書式 | `**Yurich**` と入力すると `Yurich` が太字になります。直後に元に戻すとアスタリスクが復元されます。 |

# 斜体 {#italic}

`Italic` を有効にし、`useToolbarButton(editor, 'toggleItalic')` でボタンに接続します。

1. 「Yurich」を選択して **{{copy:italic}}** を押すと `<em>Yurich</em>` になります。
2. もう一度同じボタンを押すと、書式が解除されます。

| 操作・設定 | 動作 |
| --- | --- |
| ショートカット | カーソル位置で `Mod+I` を押すと、次に入力する文字が斜体になります。もう一度押すと解除できます。 |
| HTML | 読み込んだ `<i>` は `<em>` に正規化されます。 |

# 下線 {#underline}

`Underline` を追加し、`toggleUnderline` を呼び出します。

1. 「Yurich」を選択して **{{copy:underline}}** を押すと `<u>Yurich</u>` になります。
2. 再度押すと解除されます。

| 操作・設定 | 動作 |
| --- | --- |
| 選択せずに入力 | カーソル位置で書式をオンにすると、次に入力する文字に適用されます。 |
| ショートカット | `Mod+U` が使えます。 |
| `Link` | URL に移動する文字には `Link` を使います。 |

# 取り消し線 {#strikethrough}

`Strikethrough` を追加し、`toggleStrikethrough` で選択範囲に取り消し線を付けます。

1. 「Yurich」を選択して **{{copy:strike}}** を押すと `<s>Yurich</s>` になります。文章自体は残ります。
2. もう一度同じボタンを押すと、書式が解除されます。

| 操作・設定 | 動作 |
| --- | --- |
| 選択せずに入力 | カーソル位置で書式をオンにすると、次に入力する文字に適用されます。 |
| ショートカット | ショートカットは `Mod+Shift+S` です。 |
| HTML | 入力の `<del>` は `<s>` に変換されます。 |

# インラインコード {#code}

`Code` を有効にして `toggleCode` で文中の選択範囲をコード書式にします。

1. 「fetch()」を選択して **{{copy:inlineCode}}** を押すと `<code>fetch()</code>` になります。
2. もう一度同じボタンを押すと、書式が解除されます。

| 操作・設定 | 動作 |
| --- | --- |
| 選択せずに入力 | カーソル位置で書式をオンにすると、次に入力する文字に適用されます。 |
| 複数行 | 改行を保持する独立した例には[コードブロック](/yurich/ja/features/code-block/)を使います。 |

# リンク {#link}

`Link` を有効にして `editor.execute('setLink', { href })` を実行します。例は選択を保ったまま URL を尋ねます。

1. 「{{copy:demoLink}}」を選択し **{{copy:addLink}}** で `https://example.com` を入力します。
2. リンク内で **{{copy:removeLink}}** を押すと解除されます。

| 操作・設定 | 動作 |
| --- | --- |
| URL | `http://`、`https://`、`mailto:` を使えます。 |
| 選択範囲なし | カーソルだけの場合は URL が表示テキストになります。 |
| 自動リンク | `Link` を登録すると、URL の後にスペースか Enter を入力したときや、URL を貼り付けたときにリンクになります。 |
| 選択範囲に貼り付け | 選択範囲に URL を貼り付けると、選択した文字列にリンクが付きます。 |

# 画像 {#image}

`yurich/image` の `Image` を登録し、ボタンから `editor.execute('pickImage')` を呼び出します。選んだ写真は元のカーソル位置に入ります。URL がある場合は `insertImage` に URL と代替テキストを渡します。

1. 「Yurich」の前にカーソルを置き、**{{copy:insertImage}}** を押します。
2. ロゴを選び、マウスや指で角をドラッグすると、縦横比を保ったままサイズが変わります。
3. **{{copy:resizeImage}}** を押すと幅が 48 ピクセルになります。**{{copy:removeImage}}** でロゴを削除します。
4. **{{copy:chooseImages}}** で写真を選ぶか、スクリーンショットを貼り付けるか、写真をドロップします。プレビューはエディターだけに表示されます。

| 操作・設定 | 動作 |
| --- | --- |
| プレビュー | `Image` だけを登録した場合、どの方法で追加してもファイルは端末内に残ります。プレビューは HTML と JSON に含まれません。 |
| 独自の選択画面 | `editor.execute('uploadImage', input.files)` に `FileList` をそのまま渡します。`File` や `File[]` も渡せます。 |
| すぐに送信 | `Image.configure({ upload })` を使うと、選択、貼り付け、ドロップのたびに、対象のファイルをまとめて `upload(files, signal)` に渡します。画像が 1 枚でも、ファイル順に URL の配列を返してください。 |
| 手動アップロード | `autoUpload: false` を設定し、保存時に `Image.uploadPending(editor)` を呼び出します。残りのファイルをまとめて `upload(files, signal)` に渡します。削除した写真と URL がある画像は除外されます。 |
| 本文の保存 | `await Image.uploadPending(editor)` が成功したら `editor.getHTML()` を保存します。サイズを残すには HTML で保存します。 |
| 送信の中止 | `signal` を `fetch` に渡すと、同じ写真の最後の 1 枚を削除したときにリクエスト全体が中止されます。一緒に送っていたほかの写真は再送できます。 |
| 許可する取得元 | `allowSource` で画像の取得元を制限できます。 |
| サイズ変更 | `Image.configure({ resize: false })` でハンドルを非表示にしても、`updateImage` でサイズを変更できます。 |
| 文字数 | 画像と代替テキストは `maxLength` に含まれません。画像の前後の文字と単語は別々に数えます。 |

# 見出し {#heading}

`Heading` を有効にし、`setHeading` に 1〜6 を数値で渡します。

1. 「{{copy:headingSample}}」で **{{copy:headingTwo}}** を押すと `{{copy:headingResult}}` になります。
2. **{{copy:paragraph}}** で戻せます。

| 操作・設定 | 動作 |
| --- | --- |
| 自動書式 | 段落の先頭で `#` または `##` を入力してスペースキーを押すと、それぞれレベル 1 または 2 の見出しになります。 |
| 複数ブロック | 複数の選択ブロックに適用できます。 |
| リスト項目 | リスト項目を見出しにするとリストから外れます。 |

# 番号付きリスト {#ordered-list}

`OrderedList` を追加し、順序のある項目に `toggleOrderedList` を使います。

1. 二つの段落を選んで **{{copy:ordered}}** を押すと、二つの `<li>` を持つ `<ol>` になります。
2. 両方の項目を選択し、同じボタンをもう一度押して段落に戻します。

| 操作・設定 | 動作 |
| --- | --- |
| 自動書式 | 段落の先頭で `1.` を入力してスペースキーを押すと、番号付きリストが始まります。 |
| リスト項目 | カーソルがある項目だけにも適用できます。 |
| 途中の項目 | 途中の項目を解除すると前後が分かれる場合があります。 |
| 入れ子のリスト | 親項目と子項目をまとめて選択してリストの種類を変更すると、親項目だけが変わります。子リストの種類とインデントはそのままです。 |

# 箇条書き {#unordered-list}

`UnorderedList` を追加し、`toggleUnorderedList` をボタンに接続します。

1. 「{{copy:unorderedFirst}}」と「{{copy:unorderedSecond}}」を選んで **{{copy:unordered}}** を押すと、二つの `<li>` が `<ul>` に入ります。
2. 両方の項目を選択し、同じボタンをもう一度押して段落に戻します。

| 操作・設定 | 動作 |
| --- | --- |
| 自動書式 | 段落の先頭で `-` を入力してスペースキーを押すと、箇条書きが始まります。 |
| リストの切り替え | `OrderedList` も有効にすれば、選択した項目だけを別のリスト形式に変更できます。 |
| 入れ子のリスト | 親項目と子項目をまとめて選択してリストの種類を変更すると、親項目だけが変わります。子リストの種類とインデントはそのままです。 |

# チェックリスト {#task-list}

`useEditor({ extensions: [TaskList] })`

1. **{{copy:buy}}** にチェックを入れます。最初の項目だけが完了します。
2. **{{copy:wash}}** の末尾で Enter を押すと、未完了の項目が増えます。
3. 空の項目で再び Enter を押すと通常の段落に戻ります。

| 操作 | 結果 |
| --- | --- |
| キーボード | `Mod+Enter` 現在の項目の完了状態を切り替えます。キーボードやチェックボックスも使えます。 |
| `[ ]` / `[x]` | 行頭で `[ ]` または `[x]` の後に空白を入れると未完了または完了の項目になります。 |
| Markdown | `- [ ] {{copy:buy}}` → `- [x] {{copy:buy}}` |

# 表 {#table}

`useEditor({ extensions: [Table] })`

1. **{{copy:apple}}** から **{{copy:grapes}}** までドラッグして両方のセルを選択します。**{{copy:mergeCells}}** を押すと、同じセルに果物の名前が 1 行ずつ表示されます。
2. **{{copy:splitCell}}** を押すと再び 2 セルになります。
3. **{{copy:addRow}}** と **{{copy:addColumn}}** を押すと 3 行 3 列になります。

| 操作 | 結果 |
| --- | --- |
| キーボード | Tab で次のセル、Shift+Tab で前のセルに移動します。最後のセルで Tab を押すと行が増えます。 |
| 保存 | 結合状態を残すには HTML を保存します。Markdown では先頭行が見出しとなり、結合情報が失われます。 |
| HTML | `rowspan` / `colspan` |

# 構文ハイライト {#code-highlight}

構文を色分けする場合は `CodeHighlight` だけを登録します。[コードブロック](/yurich/features/code-block/)の機能も含まれています。

1. **TypeScript** を押すと、通常の段落が TypeScript のコードブロックに変わります。
2. エディターで `const`、`string`、`"{{copy:apple}}"` がそれぞれ違う色で表示されます。
3. **{{copy:codeBlock}}** を押すと、テキストを保ったまま通常の段落に戻ります。

| 操作 | 結果 |
| --- | --- |
| 言語の設定 | `setCodeLanguage` は選択した段落をコードブロックに変えて言語を設定します。テキストは変わりません。 |
| 言語 | 言語を省略すると JavaScript、未対応の言語では色なしで表示します。 |
| HTML | 色は編集時だけ表示されます。保存した HTML には言語が残り、色指定のタグは入りません。 |
| CSS | CSS Custom Highlight 非対応のブラウザーでも色なしで編集できます。 |

# 引用ブロック {#blockquote}

`Blockquote` を有効にし、`toggleBlockquote` で引用を切り替えます。

1. 段落内で **{{copy:quote}}** を押すと `{{copy:quoteResult}}` になります。
2. もう一度同じボタンを押すと、書式が解除されます。

| 操作・設定 | 動作 |
| --- | --- |
| 自動書式 | 段落の先頭で `>` を入力してスペースキーを押すと、引用ブロックになります。 |
| 表示スタイル | 表示スタイルはアプリ側で設定します。 |
| リスト項目 | リスト項目を引用に変換するとリストから外れます。 |

# コードブロック {#code-block}

`CodeBlock` を有効にし、`toggleCodeBlock` で `<pre>` に変換します。

1. 段落内で **{{copy:codeBlock}}** を押すと `{{copy:codeBlockResult}}` になります。
2. ブロック内にプレーンテキストを 2 行貼り付け、改行が残ることを確認します。

| 操作・設定 | 動作 |
| --- | --- |
| 構文の強調 | コードを色分けし、言語も保存する場合は [`CodeHighlight`](/yurich/features/code-highlight/) だけを登録します。 |
| プレーンテキスト | プレーンテキストを貼り付けても改行が保たれます。 |

# テキストの配置 {#text-align}

`TextAlign` を有効にし、左、中央、右、両端揃えをコマンドに接続します。

1. 例の段落内で **{{copy:center}}** を押すと HTML に `style="text-align: center"` が付きます。
2. **{{copy:left}}** を押して左揃えに戻します。

| 操作・設定 | 動作 |
| --- | --- |
| HTML / JSON | JSON の `attrs.textAlign` は `"center"` です。 |
| 複数ブロック | 複数のブロックに適用されます。 |
| 再読み込み | 保存した配置を保つには読み込み先でも `TextAlign` を有効にします。 |

# 取り消しとやり直し {#history}

履歴は標準で使えます。`useCanUndo` と `useCanRedo` をボタンに接続します。

1. 文末に `!` を入力します。
2. **{{copy:undo}}** を押すと `!` が消えます。
3. **{{copy:redo}}** を押すと `!` が戻ります。

| 操作・設定 | 動作 |
| --- | --- |
| `Mod+Z` | 取り消し時に選択範囲も戻ります。 |
| 履歴の上限 | `historyLimit` の初期値は 100 です。この例では 50 件です。 |
| 文書の切り替え | `setHTML(html, { history: false })` で別文書の履歴を切り替えられます。 |

# 貼り付けと書式 {#clipboard}

保持したい書式の拡張を有効にします。貼り付けた HTML はスキーマで絞り込みます。

1. 下のサンプルをコピーしてエディターに貼り付けてください。
2. 太字とリンクは残り、斜体は文字だけになります。
<div class="clipboard-sample"><p data-clipboard-sample><strong>太字の文字</strong> · <em>斜体の文字</em> · <a href="https://example.com/">リンク</a></p></div>

| 操作・設定 | 動作 |
| --- | --- |
| 書式付きテキスト | `Heading`、`Code`、`Link` を有効にしています。この節の見出しから下の機能リンクまでをコピーして貼り付けると、見出し、インラインコード、リンクが残ります。 |
| プレーンテキスト | プレーンテキストは HTML として解析されません。 |
| `Italic` | 斜体も必要なら `Italic` を追加します。 |

# IME の変換入力 {#ime}

ブラウザーの標準 IME を使い、`onChange` で HTML プレビューを更新します。

1. 日本語 IME で「{{copy:imeSample}}」を確定し、プレビューを確認します。
2. 編集欄と HTML 出力の両方に「{{copy:imeSample}}」が表示されることを確認します。

| 操作・設定 | 動作 |
| --- | --- |
| 変換中 | 変換中は文書の正規化を止めます。 |
| プレビュー | プレビューと編集エリアを分離します。 |
| 編集時 | 毎回 `onChange` から `setHTML` を呼ぶと文書が置き換わります。 |

# 入力補完 {#suggestion}

`yurich/suggestion` の拡張を登録し、`EditorContent` の隣に `SuggestionList` を 1 つ置きます。

1. `@` を入力して Enter を押すと `@{{copy:person}}` が入ります。直後に Backspace を押すとメンション全体が消えます。
2. 空行の先頭で `/` を入力し、**{{copy:headingTwo}}** を選びます。続けて文字を入力すると見出しになります。
3. スペースの後に `:` を入力し、↓ と Enter またはタップで 🎉 を選びます。

| 場面 | 動作 |
| --- | --- |
| ↑ ↓ · Esc · IME | ↑ と ↓ で移動します。Esc で入力を残したまま一覧を閉じます。IME で文字を確定すると検索します。 |
| 名前で検索 | 配列を渡すと、`@John` と入力して `John Smith` を選べます。最初の空白で検索が終了します。 |
| サーバー検索 | `items(query, signal)` の `signal` を `fetch` に渡します。再レンダリング後も検索は続きます。検索語を変えるか一覧を閉じると、リクエストがキャンセルされます。 |
| 独自の一覧 | 独自の一覧には `SuggestionList` の代わりに `useSuggestion(editor)` を使います。一覧に `listProps` を、各項目に `getItemProps(i)` を展開します。 |
| ユーザー選択後 | 空の文書に挿入した最初のメンションの ID の保存先 `getJSON().content[0].content[0].marks[0].attrs['data-mention-id']` → `"42"`. 貼り付けた ID と権限はサーバーで確認してください。 |

# HTML と JSON の出力 {#html-and-json}

再編集用の文書は `getHTML()` で保存し、構造化データは `getJSON()` で取得します。

1. **{{copy:export}}** を押します。
2. 出力の `html` は `{{copy:exportResult}}` です。`json` の最初の段落ではテキストノードの `marks` に `bold` が含まれます。

| 操作・設定 | 動作 |
| --- | --- |
| JSON | JSON の戻り値は変更せずに扱います。 |
| 再読み込み | 読み込みの例は[HTML の保存と復元](/yurich/ja/#save-and-restore-html)を参照してください。 |

# React の状態購読 {#react-state}

`useEditorState` のセレクターでエディターから値を読みます。

1. 「{{copy:stateSample}}」の初期の長さは {{copy:stateLength}} です。
2. 末尾で Enter を押すと長さが 1 増えます。

| 操作・設定 | 動作 |
| --- | --- |
| 文字数 | `getCharacterCount()` と `maxLength` の数え方は同じです。`👍🏽`、`👨‍👩‍👧‍👦`、改行はそれぞれ 1 文字です。 |
| 単純な値 | 小さな表示には数値などを返します。 |
| ツールバー | 書式は `useIsActive`、履歴は専用フックを使えます。 |
