# 入力欄を表示する {#react-components}

`EditorContent` は `EditorProvider` の内側に置きます。子コンポーネントは `useEditorContext()` でエディターを受け取ります。`className` は CSS クラス、`ariaLabel` は入力欄の名前、`ariaDescribedBy` は説明要素の ID です。同じインスタンスで再マウントすると内容と履歴は残ります。ドラッグ＆ドロップは無効です。

{{example:api-components}}

[クイックスタート](/yurich/#quick-start)
