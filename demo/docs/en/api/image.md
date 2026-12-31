# Images {#image}

`yurich/image` · [Guide](/yurich/features/image/) · With `Image` alone, picked, pasted and dropped files stay on the device. Local previews are omitted from HTML, JSON and Markdown.

## Image.configure() {#image-configure}

`Image: Extension`
`Image.configure(options: ImageOptions): Extension`

Register `Image` for local previews, or register the configured extension below for uploads. `src` must be an absolute HTTP(S) URL without credentials.

| Option | Type | Description |
| --- | --- | --- |
| `resize?` | `boolean` | `true` · Use `Image.configure({ resize: false })` to hide the handles. You can still resize with `updateImage`. |
| `allowSource?` | `(url: URL) => boolean` | Restrict hosts with `allowSource`. |
| `upload?` | `(files: File[], signal: AbortSignal) => Promise<(string \| ImageAttributes)[]>` | One result per file in input order, even for a single file. |
| `autoUpload?` | `boolean` | Defaults to `true` with `upload`. Set `false` to upload on submit. |
| `onError?` | `(error: unknown, file: File) => void` | Reports failures per file. |

<!-- example:image-configure -->
```ts
import { Image } from 'yurich/image';

const image = Image.configure({
  autoUpload: false,
  async upload(files, signal) {
    const body = new FormData();
    for (const file of files) body.append('images', file);
    const response = await fetch('/api/images', { method: 'POST', body, signal });
    if (!response.ok) throw new Error(response.statusText);
    return response.json();
  },
});
```

## ImageAttributes / ImageUpdate {#image-commands}

`ImageAttributes = { src: string, alt?: string, width?: number, height?: number }`
`ImageUpdate = { alt?: string, width?: number | null, height?: number | null }`

| Command | Value | Description |
| --- | --- | --- |
| `pickImage` | — | Choose files |
| `uploadImage` | `File \| File[] \| FileList` | Add local files |
| `insertImage` | `ImageAttributes` | Insert by URL |
| `updateImage` | `ImageUpdate` | Edit the selected image |
| `removeImage` | — | Delete the selected image |

With [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button), `updateImage` and `removeImage` are available only when an image is selected.

Use positive integers for pixel dimensions. With `updateImage`, omitted fields stay unchanged and `null` restores automatic sizing. `removeImage` affects only the document.

<!-- example:image-commands -->
```ts
editor.execute('insertImage', {
  src: new URL('/yurich/favicon.png', location.origin).href,
  alt: {{js:imageAlt}},
  width: 32,
});
```

## Image.uploadPending() {#upload-pending}

`Image.uploadPending(editor: EditorInstance): Promise<void>`

With `autoUpload: false`, call `Image.uploadPending(editor)` when saving. Yurich passes the remaining files to `upload(files, signal)` in one call, skipping deleted photos and existing URLs. Waits for ongoing uploads. On rejection, keep the draft open and retry before saving.

<!-- example:upload-pending -->
```ts
import type { EditorInstance } from 'yurich';
import { Image } from 'yurich/image';

async function prepareSubmission(editor: EditorInstance) {
  await Image.uploadPending(editor);
  return editor.getHTML();
}
```

Pass `signal` to `fetch`. Removing the last copy of any photo cancels its entire request. You can retry the other photos in that request.

[Image](/yurich/features/image/) · [getHTML()](/yurich/api/editor-instance/#get-html)
