# Serialize another element {#serializers}

<!-- example:api-serializers -->
```ts
import { toHTML, toJSON, Bold, Link } from 'yurich';

const html = toHTML(element, [Bold, Link]);
const json = toJSON(element, [Bold, Link]);
```

`toHTML` and `toJSON` apply the schema of the given extensions to an existing HTML element. Treat the returned JSON as immutable.

[HTML and JSON output](/yurich/features/html-and-json/) · [Extension fields](/yurich/extensions/reference/)
