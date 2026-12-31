# 機能 {#features}

段落と改行は標準で使えます。太字、リスト、リンクなどの書式は、対応する拡張を登録して追加します。読み込み、貼り付け、出力にも同じルールが適用されます。

## インライン書式 {#inline-formatting}

| 拡張 | コマンド | ショートカット |
| --- | --- | --- |
| [`Bold`](/yurich/features/bold/) | `toggleBold` | `Mod+B` |
| [`Italic`](/yurich/features/italic/) | `toggleItalic` | `Mod+I` |
| [`Underline`](/yurich/features/underline/) | `toggleUnderline` | `Mod+U` |
| [`Strikethrough`](/yurich/features/strikethrough/) | `toggleStrikethrough` | `Mod+Shift+S` |
| [`Code`](/yurich/features/code/) | `toggleCode` | |
| [`Link`](/yurich/features/link/) | `setLink`、`removeLink` | |
| [`Image`](/yurich/features/image/) | `pickImage`, `insertImage`, `uploadImage`, `updateImage`, `removeImage` | |

`Mod` は macOS の Command、Windows と Linux の Control です。インライン書式は選択範囲に適用されます。カーソル位置で書式をオンにすると、次に入力する文字に適用されます。一部にだけ適用されている書式を切り替えると、選択範囲全体に適用されます。

`editor.execute('setLink', value)` に `{ href: 'https://example.com' }` を渡します。選択範囲があればその文字にリンクを設定し、カーソルだけの場合は URL をリンク付きの文字として挿入します。`removeLink` は選択範囲やカーソル位置のリンクを解除します。URL は `http://`、`https://`、`mailto:` に対応します。

## ブロックとリスト {#blocks-and-lists}

| 拡張 | コマンド | 出力 |
| --- | --- | --- |
| [`Heading`](/yurich/features/heading/) | `setHeading` に数値 1〜6、`removeHeading` | 見出し・段落 |
| [`OrderedList`](/yurich/features/ordered-list/) | `toggleOrderedList` | 番号付きリスト |
| [`UnorderedList`](/yurich/features/unordered-list/) | `toggleUnorderedList` | 箇条書き |
| [`Blockquote`](/yurich/features/blockquote/) | `toggleBlockquote` | 引用 |
| [`TaskList`](/yurich/features/task-list/) | `toggleTaskList`, `toggleTaskChecked` | チェックリスト |
| [`Table`](/yurich/features/table/) | `insertTable`, `mergeCells`, `splitCell` | 表 |
| [`CodeHighlight`](/yurich/features/code-highlight/) | `toggleCodeBlock`, `setCodeLanguage` | 構文ハイライト |
| [`CodeBlock`](/yurich/features/code-block/) | `toggleCodeBlock` | 整形済みブロック |

ブロックのコマンドは選択中のブロックに適用されます。リストのコマンドは選択中の項目を変更し、必要に応じて前後のリストを分割します。テキストだけの項目を見出し、引用、コードブロックにすると、リストから外れます。項目に段落、子リスト、表がある場合は、項目をリストに残したまま、選択した本文だけを変更します。

## テキストの配置 {#text-alignment}

[`TextAlign`](/yurich/features/text-align/) を有効にして `alignLeft`、`alignCenter`、`alignRight`、`alignJustify` を使います。配置は HTML の `text-align` と JSON の `attrs.textAlign` に保存されます。

## 編集と履歴 {#editing-and-history}

[取り消しとやり直し](/yurich/features/history/), [貼り付けと書式](/yurich/features/clipboard/), [IME の変換入力](/yurich/features/ime/), [入力補完](/yurich/features/suggestion/)

- ブラウザーの文字入力を使い、IME の変換中は文書の正規化を止めます。
- 貼り付けた HTML は有効なスキーマで絞り込み、プレーンテキストは文字列のまま扱います。`Image` を登録するだけで、画像ファイルの貼り付けとドロップができます。
- `editor.history.undo()`、`editor.history.redo()`、または `Mod+Z`、`Mod+Shift+Z`、`Mod+Y` が使えます。内容と選択範囲が一緒に復元されます。
- `useCanUndo(editor)` と `useCanRedo(editor)` でボタンの状態を同期できます。

## HTML と JSON {#html-and-json}

[HTML と JSON の出力](/yurich/features/html-and-json/)

- `editor.getHTML()` または `onChange` で HTML を読み取り、`initialValue` や `editor.setHTML(html)` で読み込みます。
- `editor.getJSON()` と `onChangeJSON` は構造化出力を返します。戻り値は変更せずに扱ってください。公開 API が読み込む形式は HTML です。
- `toHTML(element, extensions)` と `toJSON(element, extensions)` で、指定の拡張に従い DOM 要素をシリアライズできます。

実装例は [HTML の保存と復元](/yurich/#save-and-restore-html)を参照してください。

## React との連携 {#react-integration}

[React の状態購読](/yurich/features/react-state/) · [useToolbarButton](/yurich/api/use-editor/#use-toolbar-button)

- `useEditor` のインスタンスを `EditorProvider` に渡し、`EditorContent` で編集領域を表示します。
- Provider 内では `useEditorContext` でエディターを取得し、`useToolbarButton` でボタンを設定します。現在の書式は `useIsActive`、エディターから計算した値は `useEditorState` で購読できます。
- `className` で見た目を整え、`ariaLabel` または `ariaDescribedBy` で名前や説明を指定します。

新しい書式やコマンドは[カスタム拡張](/yurich/extensions/)を参照してください。全シグネチャは [API リファレンス](/yurich/api/)にあります。
