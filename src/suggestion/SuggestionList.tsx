import type { EditorInstance } from '../core/types';
import { useSuggestion } from './useSuggestion';

export function SuggestionList({ editor, className, ariaLabel }: {
  editor: EditorInstance;
  className?: string;
  ariaLabel?: string;
}) {
  const menu = useSuggestion(editor);
  if (!menu?.items.length) return null;
  return (
    <div {...menu.listProps} className={className} aria-label={ariaLabel ?? menu.trigger}>
      {menu.items.map((item, index) => (
        <button key={index} type="button" {...menu.getItemProps(index)}>{item.label}</button>
      ))}
    </div>
  );
}
