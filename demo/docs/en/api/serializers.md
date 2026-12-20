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

[HTML and JSON output](/yurich/features/html-and-json/) · [Extension fields](/yurich/extensions/reference/)
