# Autocomplete {#suggestion}

`yurich/suggestion` (v0.6+) · [Guide](/yurich/features/suggestion/) · Use one `SuggestionList` or one `useSuggestion(editor)` per editor.

## Mention.configure() {#mention}

`Mention: Extension`
`MentionItem = { id: string | number, label: string }`
`Mention.configure<T extends MentionItem>(options: { items: SuggestionItems<T> }): Extension`

Register `Mention` for direct insertion. Add `items` with `configure` to search with `@`.

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string \| number` | Nonblank string or finite number. |
| `label` | `string` | Name without the leading `@`. |

<!-- example:mention -->
```tsx
import { EditorContent, EditorProvider, useEditor } from 'yurich';
import { Mention, SuggestionList } from 'yurich/suggestion';

export function PeopleEditor() {
  const editor = useEditor({
    extensions: [Mention.configure({
      items: [{ id: '42', label: {{js:person}} }],
    })],
  });
  return (
    <EditorProvider editor={editor}>
      <EditorContent ariaLabel="{{copy:editor}}" />
      <SuggestionList editor={editor} ariaLabel="{{copy:suggestions}}" />
    </EditorProvider>
  );
}
```

## insertMention {#insert-mention}

`editor.execute('insertMention', value: MentionItem): void`

Inserts the whole name at the caret. Check pasted IDs and permissions on the server. HTML and JSON keep the ID as a string. Markdown keeps only the visible name.

<!-- example:insert-mention -->
```ts
editor.execute('insertMention', { id: '42', label: {{js:person}} });
```

## SuggestionItems {#suggestion-items}

`SuggestionItem = { label: string, id?: string | number }`
`SuggestionItems<T> = readonly T[] | ((query: string, signal: AbortSignal) => readonly T[] | Promise<readonly T[]>)`

An array matches any part of `label`, ignoring case. A function receives the query without the trigger and returns the results to display. Forward `signal` to `fetch` to cancel stale requests.

<!-- example:suggestion-items -->
```ts
import { Mention, type MentionItem } from 'yurich/suggestion';

const people = Mention.configure({
  async items(query, signal): Promise<MentionItem[]> {
    const url = '/api/people?q=' + encodeURIComponent(query);
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(response.statusText);
    return response.json();
  },
});
```

## SlashCommands() {#slash-commands}

`SlashCommands(options: { items: readonly SlashCommand[] }): Extension`
`SlashCommand = SuggestionItem & { command: string, value?: unknown }`

At the start of a line, `/` lists available commands. Pass an array and register the extension that owns each command.

<!-- example:slash-commands -->
```ts
import { Heading, useEditor } from 'yurich';
import { SlashCommands } from 'yurich/suggestion';

const slash = SlashCommands({
  items: [{ label: {{js:headingTwo}}, command: 'setHeading', value: 2 }],
});

export function useHeadingEditor() {
  return useEditor({ extensions: [Heading, slash] });
}
```

## Suggestion() {#suggestion-options}

`Suggestion<T extends SuggestionItem>(options: SuggestionOptions<T>): Extension`
`{ trigger: string, items: SuggestionItems<T>, onSelect: (editor: EditorInstance, item: T) => void }`

Use a nonempty trigger without whitespace. The first whitespace ends the search. Yurich removes the trigger and query before calling `onSelect`.

<!-- example:custom-trigger -->
```ts
import { Suggestion } from 'yurich/suggestion';

const emoji = Suggestion({
  trigger: ':',
  items: [{ label: '👋' }, { label: '🎉' }],
  onSelect: (editor, item) => editor.insertText(item.label),
});
```

## SuggestionList {#suggestion-list}

`<SuggestionList editor={editor} ariaLabel="{{copy:suggestions}}" />`

Renders buttons only when results exist. `ariaLabel` defaults to the trigger.

| Field | Type | Description |
| --- | --- | --- |
| `editor` | `EditorInstance` | `useEditor()` |
| `className?` | `string` | CSS |
| `ariaLabel?` | `string` | `aria-label` |

## useSuggestion() {#use-suggestion}

`useSuggestion(editor: EditorInstance): object | null`

Returns `null` when closed. For a custom list, spread the props below to preserve focus and keyboard navigation.

| Return value | Type | Description |
| --- | --- | --- |
| `trigger`, `query` | `string` | `@John` → `@`, `John` |
| `items` | `readonly SuggestionItem[]` | Current results |
| `activeIndex` | `number` | Highlighted index, starting at 0 |
| `loading` | `boolean` | Waiting for results |
| `error?` | `unknown` | Search failure |
| `select` | `(index: number) => void` | Accept a result |
| `close` | `() => void` | Keep the typed text |
| `listProps` | `object` | `role="listbox"`, `id`, `aria-busy` |
| `getItemProps` | `(index: number) => object` | `role="option"`, `id`, `tabIndex`, `aria-selected`, `onMouseDown`, `onClick` |

<!-- example:use-suggestion -->
```tsx
import type { EditorInstance } from 'yurich';
import { useSuggestion } from 'yurich/suggestion';

export function Menu({ editor }: { editor: EditorInstance }) {
  const menu = useSuggestion(editor);
  if (!menu?.items.length) return null;
  return (
    <div {...menu.listProps} aria-label="{{copy:suggestions}}">
      {menu.items.map((item, index) => (
        <button key={index} type="button" {...menu.getItemProps(index)}>
          {item.label}
        </button>
      ))}
    </div>
  );
}
```

[Autocomplete](/yurich/features/suggestion/) · [getSelectionRect()](/yurich/api/selection/#get-selection-rect)
