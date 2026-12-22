# 太字 {#bold}

`Bold` を `extensions` に追加し、ボタンから `toggleBold` を実行します。

「Yurich」を選択して **{{copy:bold}}** を押すと `<strong>Yurich</strong>` になります。再度押すと解除できます。 `**Yurich**` と入力すると `Yurich` が太字になります。直後に元に戻すとアスタリスクが復元されます。

`Mod+B` でも実行できます。カーソル位置で `Mod+B` を押して入力すると、新しい文字が太字になります。もう一度押すと太字を解除できます。選択範囲の一部が太字なら、範囲全体が太字になります。

# 斜体 {#italic}

`Italic` を有効にして `toggleItalic` を接続します。`onMouseDown` で選択を維持します。

「Yurich」を選択して **{{copy:italic}}** を押すと `<em>Yurich</em>` になります。

カーソル位置で `Mod+I` を押すと、次に入力する文字が斜体になります。もう一度押すと解除できます。読み込んだ `<i>` は `<em>` に正規化されます。

# 下線 {#underline}

`Underline` を追加し、`toggleUnderline` を呼び出します。

「Yurich」を選択して **{{copy:underline}}** を押すと `<u>Yurich</u>` になります。再度押すと解除されます。

カーソル位置で書式をオンにすると、次に入力する文字に適用されます。 `Mod+U` が使えます。URL に移動する文字には `Link` を使います。

# 取り消し線 {#strikethrough}

`Strikethrough` を追加し、`toggleStrikethrough` で選択範囲に取り消し線を付けます。

「Yurich」を選択して **{{copy:strike}}** を押すと `<s>Yurich</s>` になります。文章自体は残ります。

カーソル位置で書式をオンにすると、次に入力する文字に適用されます。 ショートカットは `Mod+Shift+S` です。入力の `<del>` は `<s>` に変換されます。

# インラインコード {#code}

`Code` を有効にして `toggleCode` で文中の選択範囲をコード書式にします。

「fetch()」を選択して **{{copy:inlineCode}}** を押すと `<code>fetch()</code>` になります。

カーソル位置で書式をオンにすると、次に入力する文字に適用されます。 改行を保持する独立した例には[コードブロック](/yurich/ja/features/code-block/)を使います。

# リンク {#link}

`Link` を有効にして `editor.execute('setLink', { href })` を実行します。例は選択を保ったまま URL を尋ねます。

「{{copy:demoLink}}」を選択し **{{copy:addLink}}** で `https://example.com` を入力します。リンク内で **{{copy:removeLink}}** を押すと解除されます。

`http://`、`https://`、`mailto:` を使えます。カーソルだけの場合は URL が表示テキストになります。 `Link` を登録すると、URL の後にスペースか Enter を入力したときや、URL を貼り付けたときにリンクになります。選択範囲に URL を貼り付けると、選択した文字列にリンクが付きます。

# 見出し {#heading}

`Heading` を有効にし、`setHeading` に 1〜6 を数値で渡します。

「{{copy:headingSample}}」で **{{copy:headingTwo}}** を押すと `{{copy:headingResult}}` になります。**{{copy:paragraph}}** で戻せます。 段落の先頭で `#` または `##` を入力してスペースキーを押すと、それぞれレベル 1 または 2 の見出しになります。

複数の選択ブロックに適用できます。リスト項目を見出しにするとリストから外れます。

# 番号付きリスト {#ordered-list}

`OrderedList` を追加し、順序のある項目に `toggleOrderedList` を使います。

二つの段落を選んで **{{copy:ordered}}** を押すと、二つの `<li>` を持つ `<ol>` になります。 段落の先頭で `1.` を入力してスペースキーを押すと、番号付きリストが始まります。

カーソルがある項目だけにも適用できます。途中の項目を解除すると前後が分かれる場合があります。

# 箇条書き {#unordered-list}

`UnorderedList` を追加し、`toggleUnorderedList` をボタンに接続します。

「{{copy:unorderedFirst}}」と「{{copy:unorderedSecond}}」を選んで **{{copy:unordered}}** を押すと、二つの `<li>` が `<ul>` に入ります。 段落の先頭で `-` を入力してスペースキーを押すと、箇条書きが始まります。

`OrderedList` も有効にすれば、選択した項目だけを別のリスト形式に変更できます。

# 引用ブロック {#blockquote}

`Blockquote` を有効にし、`toggleBlockquote` で引用を切り替えます。

段落内で **{{copy:quote}}** を押すと `{{copy:quoteResult}}` になります。 段落の先頭で `>` を入力してスペースキーを押すと、引用ブロックになります。

表示スタイルはアプリ側で設定します。リスト項目を引用に変換するとリストから外れます。

# コードブロック {#code-block}

`CodeBlock` を有効にし、`toggleCodeBlock` で `<pre>` に変換します。

段落内で **{{copy:codeBlock}}** を押すと `{{copy:codeBlockResult}}` になります。

プレーンテキストを貼り付けても改行が保たれます。ハイライトはアプリ側で追加できます。

# テキストの配置 {#text-align}

`TextAlign` を有効にし、左、中央、右、両端揃えをコマンドに接続します。

例の段落内で **{{copy:center}}** を押すと HTML に `style="text-align: center"` が付きます。JSON の `attrs.textAlign` は `"center"` です。

複数のブロックに適用されます。保存した配置を保つには読み込み先でも `TextAlign` を有効にします。

# 取り消しとやり直し {#history}

履歴は標準で使えます。`useCanUndo` と `useCanRedo` をボタンに接続します。

文書を編集し、**{{copy:undo}}** と **{{copy:redo}}** を試してください。取り消し時に選択範囲も戻ります。

`historyLimit` の初期値は 100 です。`setHTML(html, { history: false })` で別文書の履歴を切り替えられます。

# 貼り付けと書式 {#clipboard}

保持したい書式の拡張を有効にします。貼り付けた HTML はスキーマで絞り込みます。

下のサンプルをコピーしてエディターに貼り付けてください。太字とリンクは残り、斜体は文字だけになります。
<div class="clipboard-sample"><p data-clipboard-sample><strong>太字の文字</strong> · <em>斜体の文字</em> · <a href="https://example.com/">リンク</a></p></div>

`Heading`、`Code`、`Link` を有効にしています。この節の見出しから下の機能リンクまでをコピーして貼り付けると、見出し、インラインコード、リンクが残ります。 プレーンテキストは HTML として解析されません。斜体も必要なら `Italic` を追加します。

# IME の変換入力 {#ime}

ブラウザーの標準 IME を使い、`onChange` で HTML プレビューを更新します。

日本語 IME で「入力」を確定し、プレビューを確認します。変換中は文書の正規化を止めます。

プレビューと編集エリアを分離します。毎回 `onChange` から `setHTML` を呼ぶと文書が置き換わります。

# HTML と JSON の出力 {#html-and-json}

再編集用の文書は `getHTML()` で保存し、構造化データは `getJSON()` で取得します。

**{{copy:export}}** を押すと HTML と `bold` マーク付きの JSON がコールバックに渡ります。

JSON の戻り値は変更せずに扱います。読み込みの例は[HTML の保存と復元](/yurich/ja/#save-and-restore-html)を参照してください。

# React の状態購読 {#react-state}

`useEditorState` のセレクターでエディターから値を読みます。

「{{copy:stateSample}}」の初期の長さは {{copy:stateLength}} です。末尾で Enter を押すと長さが 1 増えます。`getCharacterCount()` と `maxLength` の数え方は同じです。`👍🏽`、`👨‍👩‍👧‍👦`、改行はそれぞれ 1 文字です。

小さな表示には数値などを返します。書式は `useIsActive`、履歴は専用フックを使えます。
