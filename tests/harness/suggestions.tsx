import type { EditorInstance } from '../../src';
import { SuggestionList, useSuggestion } from '../../src/extensions/suggestion';

export function Menu({ editor }: { editor: EditorInstance }) {
  return location.search.includes('custom')
    ? <CustomMenu editor={editor} />
    : <SuggestionList editor={editor} ariaLabel="Suggestions" />;
}

function CustomMenu({ editor }: { editor: EditorInstance }) {
  const menu = useSuggestion(editor);
  if (!menu) return null;
  return (
    <div {...menu.listProps}>
      {menu.loading ? 'Loading' : menu.error ? 'Failed' : menu.query}
      {menu.items.map((item, i) => <button key={i} {...menu.getItemProps(i)}>{item.label}</button>)}
    </div>
  );
}
