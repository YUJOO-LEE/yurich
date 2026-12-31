# Events {#events}

Receive changes as HTML or JSON, or subscribe to selection and history updates as well.

## onChange {#on-change}

`onChange?: (html: string) => void`

Pass this callback to `useEditor` to receive HTML at most once per animation frame. Loading with `history: false` can trigger it even for identical HTML.

<!-- example:on-change -->
```ts
const editor = useEditor({
  extensions: [Bold],
  onChange: html => console.log(html),
});
```

## onChangeJSON {#on-change-json}

`onChangeJSON?: (json: DocumentJSON) => void`

Receives the document as JSON at most once per frame. Top-level blocks are in `doc.content`.

<!-- example:on-change-json -->
```ts
const editor = useEditor({
  extensions: [Bold],
  onChangeJSON: doc => console.log(doc.content),
});
```

## subscribe() {#subscribe}

`editor.subscribe(listener: () => void): () => void`

Registers a listener for content, selection, editing mode, history and extension changes. Call the returned function to unsubscribe.

<!-- example:subscribe -->
```ts
useEffect(() => {
  const unsubscribe = editor.subscribe(() => {
    console.log(editor.getSelectedText());
  });
  return unsubscribe;
}, [editor]);
```

## revision {#revision}

`editor.revision: number`

Increases when content, selection, editing mode, history or the schema changes. Replacing a command can notify subscribers without increasing this number. Use `useIsActive` to track the command.

<!-- example:revision -->
```ts
const revision = useEditorState(editor, e => e.revision);
```
