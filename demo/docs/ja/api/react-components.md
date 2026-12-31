# React コンポーネント {#react-components}

`EditorProvider` でインスタンスを共有し、`EditorContent` で編集領域を表示します。

{{member:editor-provider}}

`useEditor()` の戻り値を `editor` に渡します。子は `useEditorContext()` で取得できます。

{{example:editor-provider}}

{{member:editor-content}}

同じインスタンスで再マウントすると内容と履歴が残ります。`Image` を登録するだけで、画像ファイルの貼り付けとドロップができます。

**`EditorContentProps`**

| プロパティ | 型 | 説明 |
| --- | --- | --- |
| `className?` | `string` | 編集領域の CSS クラスです。 |
| `ariaLabel?` | `string` | 編集領域のアクセシブルな名前です。 |
| `ariaDescribedBy?` | `string` | 説明要素の ID です。 |
| `placeholder?` | `string` | 空のときに CSS で表示するヒントです。 |

{{example:editor-content}}

`placeholder` で `aria-placeholder` を設定します。文字、画像、表、タスクがいずれもない場合は `data-empty` も付きます。CSS でヒントを表示します。

```css
.body[data-empty]:not(:focus)::before {
  content: attr(aria-placeholder);
  float: inline-start;
  height: 0;
  pointer-events: none;
  color: #767676;
}
```

[クイックスタート](/yurich/#quick-start)
