# Serializers {#serializers}

Apply an extension schema to the contents of an element outside the editor.

## toHTML() {#to-html}

`toHTML(el: HTMLElement, extensions: Extension[]): string`

Returns sanitized inner HTML. `Bold` converts `<b>` to `<strong>`.

<!-- example:to-html -->
```ts
import { Bold, toHTML } from 'yurich';

const el = document.createElement('div');
el.innerHTML = '<p><b>Yurich</b></p>';
toHTML(el, [Bold]); // <p><strong>Yurich</strong></p>
```

## toJSON() {#to-json}

`toJSON(el: HTMLElement, extensions: Extension[]): DocumentJSON`

Returns a document tree with top-level blocks in `doc.content`. Treat the result as immutable.

<!-- example:to-json -->
```ts
import { Bold, toJSON } from 'yurich';

const el = document.createElement('div');
el.innerHTML = '<p><strong>Yurich</strong></p>';
const doc = toJSON(el, [Bold]);
doc.content[0].type; // 'paragraph'
```

## DocumentJSON {#document-json}

`DocumentJSON = { type: 'doc', content: NodeJSON[] }`
`NodeJSON = { type: string, attrs?: Record<string, unknown>, content?: NodeJSON[], text?: string, marks?: MarkJSON[] }`
`MarkJSON = { type: string, attrs?: Record<string, unknown> }`

For `<p><strong>Yurich</strong></p>` with `Bold`, the first paragraph contains a text node. Its first mark is `bold`.

<!-- example:document-json -->
```ts
const first = editor.getJSON().content[0]?.content?.[0];
first?.text; // 'Yurich'
first?.marks?.[0]?.type; // 'bold'
```

[HTML and JSON output](/yurich/features/html-and-json/) · [Extension fields](/yurich/extensions/reference/)
