import type { EditorInstance } from '../core/types';
import { activeSearches, isInlineMark, sourceOf, type Source, type SuggestionItem } from './extensions';

export type SuggestionState = {
  trigger: string;
  query: string;
  items: readonly SuggestionItem[];
  activeIndex: number;
  loading: boolean;
  error?: unknown;
  select: (index: number) => void;
  close: () => void;
};

// Prefer the most specific prefix, e.g. "::" over ":".
function findSource(editor: EditorInstance, text: string, end: number) {
  let start = end;
  let source: Source | undefined;
  for (const extension of editor.extensions) {
    const candidate = sourceOf(extension);
    if (!candidate || candidate.trigger.length <= (source?.trigger.length ?? 0)) continue;
    const { trigger } = candidate;
    if (trigger.length > end || text.lastIndexOf(trigger, end - trigger.length) < 0) continue;
    if (start === end) {
      while (start && !/\s/.test(text[start - 1])) start--;
    }
    if (start + trigger.length <= end && text.startsWith(trigger, start)) source = candidate;
  }
  if (source) return { start, source };
}

function findMatch(editor: EditorInstance, root: HTMLElement) {
  const selection = root.ownerDocument.getSelection();
  const node = selection?.focusNode;
  if (!editor.isEditable || !root.isConnected || root.ownerDocument.activeElement !== root ||
      !selection || selection.anchorNode !== node || selection.anchorOffset !== selection.focusOffset ||
      !(node instanceof Text) || !root.contains(node)) return;
  const end = selection.focusOffset;
  const text = node.data;
  const found = findSource(editor, text, end);
  if (!found || node.parentElement!.closest('a,code,pre,[contenteditable=false]')) return;
  const { start, source } = found;
  if (!start) {
    let first: Node = node;
    while (!first.previousSibling && first.parentNode && isInlineMark(editor, first.parentNode)) first = first.parentNode;
    let previous: Node | null = first.previousSibling;
    while (previous?.lastChild && isInlineMark(editor, previous)) previous = previous.lastChild;
    if (previous && previous.nodeName !== 'BR' &&
        (source.trigger === '/' || !/\s$/.test(previous.textContent ?? ''))) return;
  } else if (source.trigger === '/') return;
  return { node, start, end, source, query: text.slice(start + source.trigger.length, end) };
}

function choices(editor: EditorInstance, source: Source, items: readonly SuggestionItem[], query = '') {
  const term = query.toLowerCase();
  return items.filter(item => typeof item?.label === 'string' &&
    (!term || item.label.toLowerCase().includes(term)) && (!source.accepts || source.accepts(item, editor)));
}

function sameChoice(item: SuggestionItem, previous: SuggestionItem) {
  if (item === previous) return true;
  const keys = Object.keys(item);
  return keys.length === Object.keys(previous).length &&
    keys.every(key => Object.is(Reflect.get(item, key), Reflect.get(previous, key)));
}

export function bindSuggestions(editor: EditorInstance, root: HTMLElement, publish: (state: SuggestionState | null) => void) {
  let active: SuggestionState | null = null;
  let pending: AbortController | undefined;
  let match: ReturnType<typeof findMatch>;
  let composing = false;
  let editingQuery: InputEvent | undefined;
  let disposed = false;
  let pressing = false;
  const doc = root.ownerDocument;
  const update = (state: SuggestionState | null) => {
    active = state;
    publish(state);
  };

  const close = (notify = true) => {
    if (!match) return;
    match = undefined;
    activeSearches.delete(editor);
    const request = pending;
    pending = undefined;
    if (notify && (!pressing || !root.isConnected)) update(null);
    request?.abort();
  };

  // Removing an inline menu on blur can move the pressed button before mouseup.
  const press = () => { pressing = !!match; };
  const release = () => {
    pressing = false;
    if (!match && active) update(null);
  };

  const current = (next = match && findMatch(editor, root)) => {
    if (!match) return false;
    if (next && next.node === match.node && next.start === match.start && next.source.trigger === match.source.trigger) {
      if (next.query === match.query) return true;
      // The editor can notify subscribers before input. Replace the results in one render.
      if (editingQuery && !editingQuery.defaultPrevented) return false;
    }
    close();
    return false;
  };

  const search = () => {
    if (composing || disposed) return;
    const found = findMatch(editor, root);
    if (!found) return close();
    if (current(found)) return;
    close(false);
    match = found;
    const { node, start, end, source, query } = found;
    let extensions = editor.extensions;
    let items: readonly SuggestionItem[] = [];

    // React may recreate equivalent inline extensions. Keep the highlighted row only
    // while the same choices remain available, and use the latest selection callback.
    const refresh = () => {
      if (extensions === editor.extensions || match !== found) return;
      extensions = editor.extensions;
      const next = findMatch(editor, root)?.source;
      if (!next || next.trigger !== source.trigger || next.accepts !== source.accepts) return close();
      if (typeof next.items === 'function') {
        if (typeof source.items !== 'function') return close();
      } else {
        const fresh = choices(editor, next, next.items, query);
        if (typeof source.items === 'function' || fresh.length !== items.length ||
            fresh.some((item, i) => !sameChoice(item, items[i]))) return close();
        items = fresh;
      }
      found.source = next;
    };
    activeSearches.set(editor, refresh);

    const state = {
      trigger: source.trigger, query, activeIndex: 0, items, loading: false,
      close: () => { if (match === found) close(); },
      select(index: number) {
        if (match !== found || !current()) return;
        const item = items[index];
        if (!item) return;
        if (found.source.accepts && !found.source.accepts(item, editor)) return close();
        close();
        editor.change(() => {
          node.deleteData(start, end - start);
          const selection = doc.getSelection()!;
          selection.collapse(node, start);
          if (!node.length && !node.previousSibling && !node.nextSibling) {
            const parent = node.parentNode!;
            node.replaceWith(doc.createElement('br'));
            selection.collapse(parent, 0);
          }
          found.source.onSelect(editor, item);
        });
      },
    };
    if (typeof source.items !== 'function') {
      items = choices(editor, source, source.items, query);
      return update({ ...state, items });
    }

    const finish = (response: readonly SuggestionItem[]) => {
      if (match !== found || !current()) return;
      pending = undefined;
      items = choices(editor, source, response);
      update({ ...state, items });
    };
    const fail = (error: unknown) => {
      if (match !== found || !current()) return;
      pending = undefined;
      update({ ...state, error });
    };
    try {
      pending = new AbortController();
      const response = source.items(query, pending.signal);
      if ('then' in response) {
        response.then(finish).catch(fail);
        if (match === found && current()) update({ ...state, loading: true });
      } else finish(response);
    } catch (error) {
      fail(error);
    }
  };

  const keydown = (event: KeyboardEvent) => {
    if (!active || composing || event.isComposing || event.keyCode === 229 || event.defaultPrevented ||
        event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const { key } = event;
    const count = active.items.length;
    if (!count) {
      if (key === 'Escape') close();
      return;
    }
    if (key !== 'Escape' && key !== 'Enter' && key !== 'ArrowUp' && key !== 'ArrowDown') return;
    if (!current()) return;
    event.preventDefault();
    event.stopPropagation();
    if (key === 'Escape') return close();
    if (key === 'Enter') return active.select(active.activeIndex);
    const delta = key === 'ArrowDown' ? 1 : -1;
    update({ ...active, activeIndex: (active.activeIndex + count + delta) % count });
  };
  const beforeInput = (event: InputEvent) => {
    editingQuery = match && !event.isComposing &&
      (event.inputType === 'insertText' || event.inputType.endsWith('Backward')) ? event : undefined;
    if (event.inputType !== 'insertParagraph' || !active?.items.length || composing ||
        event.isComposing || !event.cancelable || event.defaultPrevented || !current()) return;
    event.preventDefault();
    event.stopPropagation();
    active.select(active.activeIndex);
  };
  const input = (event: Event) => {
    if (event instanceof InputEvent && !event.isComposing &&
        (event.inputType === 'insertText' || (editingQuery && event.inputType.startsWith('delete')))) {
      queueMicrotask(() => {
        search();
        editingQuery = undefined;
      });
    }
  };
  const start = () => {
    composing = true;
    close();
  };
  const end = () => {
    composing = false;
    queueMicrotask(search);
  };
  const blur = () => {
    composing = false;
    editingQuery = undefined;
    close();
  };
  doc.addEventListener('mousedown', press, true);
  doc.addEventListener('mouseup', release, true);
  doc.defaultView?.addEventListener('blur', release);
  root.addEventListener('keydown', keydown, true);
  root.addEventListener('beforeinput', beforeInput, true);
  root.addEventListener('input', input);
  root.addEventListener('compositionstart', start);
  root.addEventListener('compositionend', end);
  root.addEventListener('blur', blur);
  const unsubscribe = editor.subscribe(current);
  return () => {
    disposed = true;
    doc.removeEventListener('mousedown', press, true);
    doc.removeEventListener('mouseup', release, true);
    doc.defaultView?.removeEventListener('blur', release);
    release();
    root.removeEventListener('keydown', keydown, true);
    root.removeEventListener('beforeinput', beforeInput, true);
    root.removeEventListener('input', input);
    root.removeEventListener('compositionstart', start);
    root.removeEventListener('compositionend', end);
    root.removeEventListener('blur', blur);
    unsubscribe();
    close();
  };
}
