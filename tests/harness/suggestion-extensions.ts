import { Mention, SlashCommands, Suggestion } from '../../src/extensions/suggestion';

declare global {
  interface Window {
    replacement: ReturnType<typeof Suggestion>;
    queries: { query: string; signal: AbortSignal; resolve: (items: { label: string }[]) => void; reject: (reason: Error) => void }[];
  }
}

if (location.search.includes('suggestions')) {
  const viewport = document.createElement('meta');
  viewport.name = 'viewport';
  viewport.content = 'width=device-width, initial-scale=1';
  document.head.append(viewport);
}
window.queries = [];
export const inlineSuggestions = (draft: string) => [
  Mention.configure({
    items: (query, signal) => new Promise<{ label: string }[]>((resolve, reject) => {
      window.queries.push({ query, signal, resolve, reject });
    }).then(items => items.map(item => ({ ...item, id: 42 }))),
  }),
  Suggestion({
    trigger: ':',
    items: () => draft ? [{ label: 'Wave' }] : [],
    onSelect: editor => editor.insertText('👋'),
  }),
];

window.replacement = Suggestion({
  trigger: ':',
  items: [{ label: 'apple' }],
  onSelect: (editor, item) => editor.insertText(item.label),
});

export const suggestions = location.search.includes('direct') ? [Mention] : [
  Mention.configure({ items: [{ label: '유주', id: 42 }, { label: 'John Smith', id: 'j' }, { label: 'Invalid', id: '' }] }),
  SlashCommands({ items: [
    { label: 'Heading', command: 'setHeading', value: 2 },
    { label: 'Quote', command: 'toggleBlockquote' },
    { label: 'Missing', command: 'unavailable' },
  ] }),
  Suggestion({
    trigger: '[[',
    items: [{ label: 'Guide', text: 'Read the guide' }],
    onSelect: (editor, item) => editor.insertText(item.text),
  }),
  Suggestion({
    trigger: ':',
    items: (query, signal) => new Promise<{ label: string }[]>((resolve, reject) => {
      window.queries.push({ query, signal, resolve, reject });
    }),
    onSelect: (editor, item) => editor.insertText(item.label),
  }),
];
