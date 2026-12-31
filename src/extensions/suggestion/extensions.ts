import type { EditorInstance, Extension } from '../../core/types';

export type SuggestionItem = { label: string; id?: string | number };
export type MentionItem = SuggestionItem & { id: string | number };
export type SlashCommand = SuggestionItem & { command: string; value?: unknown };

export type SuggestionItems<T extends SuggestionItem> = readonly T[] |
  ((query: string, signal: AbortSignal) => readonly T[] | Promise<readonly T[]>);

export type SuggestionOptions<T extends SuggestionItem> = {
  trigger: string;
  items: SuggestionItems<T>;
  onSelect: (editor: EditorInstance, item: T) => void;
};

export type Source = {
  trigger: string;
  items: SuggestionItems<SuggestionItem>;
  accepts?(item: SuggestionItem, editor: EditorInstance): boolean;
  onSelect(editor: EditorInstance, item: SuggestionItem): void;
};

const sourceKey = Symbol('suggestion');
export const sourceOf = (extension: Extension & { [sourceKey]?: Source }) => extension[sourceKey];

export const isInlineMark = (editor: EditorInstance, node: Node) =>
  node instanceof HTMLElement && editor.extensions.some(ext => ext.marks?.some(mark => mark.tag === node.localName));

// A replacement with the same extension name does not change the editor revision.
export const activeSearches = new WeakMap<EditorInstance, () => void>();
export function refreshSearch(editor: EditorInstance) {
  activeSearches.get(editor)?.();
}

export function withSource(extension: Extension, source: Source): Extension {
  if (!source.trigger || /\s/.test(source.trigger)) {
    throw new Error('A suggestion trigger must be nonempty and contain no whitespace.');
  }
  const configured = { bind: refreshSearch, ...extension, [sourceKey]: source };
  return configured;
}

export function Suggestion<T extends SuggestionItem>(options: SuggestionOptions<T>): Extension {
  return withSource({ name: 'suggestion:' + options.trigger }, options);
}

function canExecute({ command }: SlashCommand, editor: EditorInstance) {
  return command === 'clearFormatting' || editor.extensions.some(ext =>
    ext.commands && Object.hasOwnProperty.call(ext.commands, command) && ext.commands[command]);
}

export function SlashCommands({ items }: { items: readonly SlashCommand[] }): Extension {
  return withSource({ name: 'slashCommands' }, {
    trigger: '/',
    items,
    accepts: canExecute,
    onSelect(editor, { command, value }: SlashCommand) {
      editor.execute(command, value);
    },
  });
}
