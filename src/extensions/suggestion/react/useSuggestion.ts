import { useEffect, useId, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import type { EditorInstance } from '../../../core/types';
import { bindSuggestions, type SuggestionState } from '../controller';

export function useSuggestion(editor: EditorInstance) {
  const id = useId();
  const [state, setState] = useState<SuggestionState | null>(null);
  const pressed = useRef<SuggestionState['select'] | null>(null);
  const root = useSyncExternalStore(editor.subscribe, () => editor.el?.isConnected ? editor.el : null, () => null);
  useEffect(() => {
    if (root) return bindSuggestions(editor, root, setState);
  }, [editor, root]);

  const active = state?.items.length ? state.activeIndex : -1;
  const open = active >= 0;
  useEffect(() => {
    if (!root || !open) return;
    const attrs = ['aria-autocomplete', 'aria-controls', 'aria-activedescendant'];
    const previous = attrs.map(key => [key, root.getAttribute(key)] as const);
    root.setAttribute('aria-autocomplete', 'list');
    root.setAttribute('aria-controls', id);
    return () => {
      pressed.current = null;
      for (const [key, value] of previous) {
        if (value === null) root.removeAttribute(key);
        else root.setAttribute(key, value);
      }
    };
  }, [open, root, id]);
  useEffect(() => {
    if (!root || active < 0) return;
    const optionId = id + '-' + active;
    root.setAttribute('aria-activedescendant', optionId);
    const list = root.ownerDocument.getElementById(id);
    if (!list || list.scrollHeight <= list.clientHeight) return;
    const option = root.ownerDocument.getElementById(optionId)?.getBoundingClientRect();
    if (!option) return;
    const top = list.getBoundingClientRect().top + list.clientTop;
    const bottom = top + list.clientHeight;
    if (option.top < top) list.scrollTop += option.top - top;
    else if (option.bottom > bottom) list.scrollTop += option.bottom - bottom;
  }, [active, root, id, state?.items]);

  if (!state) return null;
  const { select } = state;
  const onMouseDown = (event: MouseEvent) => {
    event.preventDefault();
    pressed.current = select;
  };
  return {
    ...state,
    listProps: { id, role: 'listbox', 'aria-busy': state.loading },
    getItemProps: (index: number) => ({
      id: id + '-' + index,
      role: 'option',
      tabIndex: -1,
      'aria-selected': index === active,
      onMouseDown,
      onClick: (event?: MouseEvent) => {
        const start = pressed.current;
        pressed.current = null;
        if (!event?.detail || !start || start === select) select(index);
      },
    }),
  };
}
