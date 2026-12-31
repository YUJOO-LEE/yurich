import type { EditorInstance } from '../../core/types';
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

function previousContent(node: Node) {
  const previous = node.previousSibling;
  return previous instanceof HTMLInputElement && previous.type === 'checkbox' ? previous.previousSibling : previous;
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
    let previous: Node | null = previousContent(first);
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
  let pressing = false;
  const listeners = new AbortController();
  const { signal } = listeners;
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

  const validateMatch = (next = match && findMatch(editor, root)) => {
    if (!match) return false;
    if (next && next.node === match.node && next.start === match.start && next.source.trigger === match.source.trigger) {
      if (next.query === match.query) return true;
      // The editor can notify subscribers before input. Replace the results in one render.
      if (editingQuery && !editingQuery.defaultPrevented) return false;
    }
    close();
    return false;
  };

  const select = (index: number) => {
    const item = active?.items[index];
    if (!match || !item) return;
    const { node, start, end, source } = match;
    if (source.accepts && !source.accepts(item, editor)) return close();
    close();
    editor.change(() => {
      node.deleteData(start, end - start);
      const selection = doc.getSelection()!;
      if (!node.length && !previousContent(node) && !node.nextSibling) {
        const parent = node.parentNode!;
        node.replaceWith(doc.createElement('br'));
        selection.collapse(parent, parent.childNodes.length - 1);
      } else selection.collapse(node, start);
      source.onSelect(editor, item);
    });
  };

  const search = () => {
    if (composing || signal.aborted) return;
    const found = findMatch(editor, root);
    if (!found) return close();
    if (validateMatch(found)) return;
    close(false);
    match = found;
    const isCurrent = () => match === found && validateMatch();
    const { source, query } = found;
    let extensions = editor.extensions;

    // React may recreate equivalent inline extensions. Keep the highlighted row only
    // while the same choices remain available, and use the latest selection callback.
    activeSearches.set(editor, () => {
      if (extensions === editor.extensions || match !== found) return;
      extensions = editor.extensions;
      const next = findMatch(editor, root)?.source;
      if (!next || next.trigger !== source.trigger || next.accepts !== source.accepts) return close();
      if (typeof next.items !== typeof source.items) return close();
      if (typeof next.items !== 'function' && active) {
        const { items } = active;
        const fresh = choices(editor, next, next.items, query);
        if (fresh.length !== items.length || fresh.some((item, i) => !sameChoice(item, items[i]))) return close();
        active = { ...active, items: fresh };
      }
      found.source = next;
    });

    const state: SuggestionState = {
      trigger: source.trigger, query, activeIndex: 0, items: [], loading: false,
      close: () => { if (match === found) close(); },
      select: index => { if (isCurrent()) select(index); },
    };
    if (typeof source.items !== 'function') {
      return update({ ...state, items: choices(editor, source, source.items, query) });
    }

    const finish = (response: readonly SuggestionItem[]) => {
      if (!isCurrent()) return;
      pending = undefined;
      update({ ...state, items: choices(editor, source, response) });
    };
    const fail = (error: unknown) => {
      if (!isCurrent()) return;
      pending = undefined;
      update({ ...state, error });
    };
    try {
      pending = new AbortController();
      const response = source.items(query, pending.signal);
      if ('then' in response) {
        response.then(finish).catch(fail);
        if (isCurrent()) update({ ...state, loading: true });
      } else finish(response);
    } catch (error) {
      fail(error);
    }
  };

  const handleKey = (event: KeyboardEvent | InputEvent, key: string) => {
    if (!active || composing || event.isComposing || event.defaultPrevented) return;
    const count = active.items.length;
    if (!count) {
      if (key === 'Escape') close();
      return;
    }
    if (key !== 'Escape' && key !== 'Enter' && key !== 'ArrowUp' && key !== 'ArrowDown') return;
    if (!validateMatch()) return;
    event.preventDefault();
    event.stopPropagation();
    if (key === 'Escape') return close();
    if (key === 'Enter') return select(active.activeIndex);
    if (count === 1) return;
    const delta = key === 'ArrowDown' ? 1 : -1;
    update({ ...active, activeIndex: (active.activeIndex + count + delta) % count });
  };

  const capture = { capture: true, signal };
  doc.addEventListener('mousedown', press, capture);
  doc.addEventListener('mouseup', release, capture);
  doc.defaultView?.addEventListener('blur', release, { signal });
  root.addEventListener('keydown', event => {
    if (event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    handleKey(event, event.key);
  }, capture);
  root.addEventListener('beforeinput', event => {
    editingQuery = match && !event.isComposing &&
      (event.inputType === 'insertText' || event.inputType.endsWith('Backward')) ? event : undefined;
    if (event.inputType === 'insertParagraph' && event.cancelable) handleKey(event, 'Enter');
  }, capture);
  root.addEventListener('input', event => {
    if (event instanceof InputEvent && !event.isComposing &&
        (event.inputType === 'insertText' || (editingQuery && event.inputType.startsWith('delete')))) {
      queueMicrotask(() => {
        search();
        editingQuery = undefined;
      });
    }
  }, { signal });
  root.addEventListener('compositionstart', () => {
    composing = true;
    close();
  }, { signal });
  root.addEventListener('compositionend', () => {
    composing = false;
    queueMicrotask(search);
  }, { signal });
  root.addEventListener('blur', () => {
    composing = false;
    editingQuery = undefined;
    close();
  }, { signal });
  const unsubscribe = editor.subscribe(validateMatch);
  return () => {
    listeners.abort();
    unsubscribe();
    release();
    close();
  };
}
