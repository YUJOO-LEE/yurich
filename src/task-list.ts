import type { BlockSpec, EditorInstance, Extension } from './core/types';

const selector = 'li[data-checked]';

function checkbox(item: Element) {
  const first = item.firstElementChild;
  return first instanceof HTMLInputElement && first.type === 'checkbox' ? first : null;
}

function taskName(item: Element): string {
  if (!item.firstElementChild) return item.textContent;
  let name = '';
  for (const child of item.childNodes) {
    if (child instanceof Text) name += child.data;
    else if (child instanceof HTMLImageElement) name += child.alt;
    else if (child instanceof HTMLBRElement) name += ' ';
    else if (child instanceof HTMLParagraphElement) name += ' ' + taskName(child) + ' ';
    else if (child instanceof Element && !child.matches('ul,ol')) name += taskName(child);
  }
  return name;
}

function updateName(input: HTMLInputElement, item: Element) {
  const name = taskName(item).trim();
  if (name === input.getAttribute('aria-label')) return;
  if (name) input.setAttribute('aria-label', name);
  else input.removeAttribute('aria-label');
}

function labelCheckbox(input: HTMLInputElement, item: Element, editing: boolean) {
  // A reference to the whole item would also read its nested lists.
  if (editing && 'ariaLabelledByElements' in input && !item.querySelector('ul,ol')) {
    if (input.hasAttribute('aria-labelledby')) return;
    input.removeAttribute('aria-label');
    input.ariaLabelledByElements = [item];
  } else {
    input.removeAttribute('aria-labelledby');
    updateName(input, item);
  }
}

function addCheckbox(item: Element, checked: boolean, editing: boolean) {
  const input = item.ownerDocument.createElement('input');
  input.type = 'checkbox';
  input.contentEditable = 'false';
  labelCheckbox(input, item, editing);
  if (checked) input.defaultChecked = true;
  item.prepend(input);
}

// Build row snapshots on text edits only. A structural edit already visits the entire list.
const typingLists = new WeakSet<Element>();
const historyRows = new WeakMap<Element, { blocks: ReadonlyMap<string, BlockSpec>; html: string }>();

function render(item: Element) {
  if (item.parentElement) typingLists.delete(item.parentElement);
  historyRows.delete(item);
  const state = item.getAttribute('data-checked');
  if (state === null) return;
  const checked = state === 'true';
  const input = item.firstChild;
  if (!(input instanceof HTMLInputElement) || input.type !== 'checkbox') return addCheckbox(item, checked, true);
  labelCheckbox(input, item, true);
  if (input.defaultChecked !== checked) input.defaultChecked = checked;
  if (input.checked !== checked) input.checked = checked;
}

function checkboxItem(target: EventTarget | null) {
  return target instanceof HTMLInputElement && target.parentElement?.matches(selector) ? target.parentElement : null;
}

function focusedItem(editor: EditorInstance) {
  const focused = checkboxItem(document.activeElement);
  return focused && editor.el?.contains(focused) ? focused : null;
}

function taskAt(node: Node | null) {
  const item = (node instanceof Element ? node : node?.parentElement)?.closest('li,table');
  return item instanceof HTMLLIElement && item.matches(selector) ? item : null;
}

function currentItem(editor: EditorInstance) {
  const focused = focusedItem(editor);
  if (focused) return focused;
  const selection = getSelection();
  if (selection?.rangeCount !== 1 || !editor.el?.contains(selection.focusNode)) return null;
  const item = taskAt(selection.anchorNode);
  return editor.el.contains(item) ? item : null;
}

function toggle(item: HTMLElement) {
  item.dataset.checked = String(item.dataset.checked !== 'true');
}

// WebKit deletes the whole following task when Delete reaches its non-editable checkbox.
function joinNextTask(editor: EditorInstance, event: InputEvent, blockSelector: string) {
  const target = event.getTargetRanges()[0];
  const next = target?.endContainer;
  if (!(next instanceof HTMLLIElement) || target.endOffset || !next.matches(selector) ||
      next.contains(target.startContainer) || !editor.el?.contains(next)) return;
  const start = target.startContainer;
  const line = (start instanceof Element ? start : start.parentElement)?.closest(blockSelector);
  if (!line || !editor.el.contains(line) || !getSelection()?.isCollapsed) return;
  event.preventDefault();
  editor.change(() => {
    const list = next.parentElement!;
    checkbox(next)?.remove();
    const first = next.firstChild;
    if (first instanceof HTMLParagraphElement) first.replaceWith(...first.childNodes);
    if (next.firstChild === next.lastChild && next.firstChild instanceof HTMLBRElement) next.firstChild.remove();
    if (line.contains(list)) list.before(...next.childNodes);
    else line.append(...next.childNodes);
    next.remove();
    if (!list.firstChild) list.remove();
  });
}

// Check the original boundary before extractContents clones empty marks or paragraphs.
function beforeChildList(item: HTMLElement, range: Range) {
  let node = range.startContainer;
  if (node instanceof Text && range.startOffset < node.length) return false;
  let next: Node | null = node.childNodes.item(range.startOffset);
  while (!next && node !== item) {
    next = node.nextSibling;
    node = node.parentNode!;
  }
  return node === item && next instanceof Element && next.matches('ul,ol');
}

function splitTask(item: HTMLElement, end: HTMLElement, range: Range, selection: Selection, blockSelector: string) {
  if (range.startContainer === item && !range.startOffset) range.setStart(item, 1);
  range.deleteContents();
  let next = end;
  if (item === end) {
    next = item.ownerDocument.createElement('li');
    if (!beforeChildList(item, range)) {
      range.setEnd(item, item.childNodes.length);
      next.append(range.extractContents());
    }
    item.after(next);
  }
  next.dataset.checked = 'false';
  for (const row of [item, next]) {
    render(row);
    let line = row;
    let content = row.childNodes[1];
    while (content instanceof HTMLElement && content.matches(blockSelector) && !content.matches('ul,ol,table')) {
      line = content;
      content = line.childNodes[0];
    }
    if (!line.textContent && !line.querySelector('br,img,ul,ol')) line.append(document.createElement('br'));
    if (row === next) selection.collapse(line, line === row ? 1 : 0);
  }
}

const listItem: BlockSpec = {
  tag: 'li', type: 'listItem', normalize: render,
  task: {
    owns: el => !el.previousSibling && !!checkboxItem(el),
    history(block, blocks) {
      if (!typingLists.has(block) || block.hasAttributes() || block.childNodes.length !== block.childElementCount) return;
      let html = '<' + block.localName + '>';
      for (let item = block.firstElementChild; item; item = item.nextElementSibling) {
        let row = historyRows.get(item);
        if (row?.blocks !== blocks) {
          row = { blocks, html: item.outerHTML };
          historyRows.set(item, row);
        }
        html += row.html;
      }
      return html + '</' + block.localName + '>';
    },
    label(node) {
      const item = node.parentElement?.closest('li');
      if (!item) return;
      const input = checkbox(item);
      // A child task is serialized as part of its top-level list item.
      for (let row: Element | null = item; row; row = row.parentElement?.closest('li') ?? null) {
        historyRows.delete(row);
        if (row.parentElement?.matches('ul,ol')) typingLists.add(row.parentElement);
      }
      if (input && !input.hasAttribute('aria-labelledby')) updateName(input, item);
    },
    input(editor, node, end) {
      const line = node.parentElement;
      if (!line || node.previousSibling) return;
      const prefix = node.data.slice(0, end - 1);
      if (!/^\[[ \u00a0xX]?\]$/.test(prefix)) return;
      const container = line instanceof HTMLParagraphElement ? line.parentElement : line;
      const existing = container instanceof HTMLLIElement ? container : null;
      if (existing) {
        if (existing.hasAttribute('data-checked') || (line !== existing && line.previousSibling)) return;
      } else if (container !== editor.el && !(container instanceof HTMLTableCellElement)) return;
      editor.change(() => {
        if (!existing) editor.toggleList('task');
        const item = existing ?? node.parentElement!;
        item.dataset.checked = String(/x/i.test(prefix));
        node.deleteData(0, end);
        if (!node.length && !node.nextSibling) node.after(document.createElement('br'));
        render(item);
        getSelection()?.collapse(node.parentNode, node.parentNode === item ? 1 : 0);
      });
    },
  },
  read(source, target, _, editing = false) {
    const value = source.getAttribute('data-checked');
    const first = source.firstElementChild;
    const input = value === null ? checkbox(first instanceof HTMLParagraphElement ? first : source) : null;
    if (value !== 'true' && value !== 'false' && !input) return;
    const checked = value === 'true' || !!input?.checked;
    if (target instanceof HTMLElement) {
      // WebKit adds a clipboard-only break before the first non-editable checkbox.
      if (first?.matches('br.Apple-interchange-newline') && first.nextElementSibling instanceof HTMLInputElement) {
        target.firstElementChild?.remove();
      }
      target.setAttribute('data-checked', String(checked));
      addCheckbox(target, checked, editing);
    } else {
      target.type = 'taskItem';
      target.attrs = { ...target.attrs, checked };
    }
  },
};

const mounted = new WeakSet<HTMLElement>();

export const TaskList: Extension = {
  name: 'taskList',
  ownSelection: true,
  blocks: [{ tag: 'ul', type: 'unorderedList' }, { tag: 'ol', type: 'orderedList' }, listItem],
  commands: {
    toggleTaskList: editor => editor.toggleList('task'),
    toggleTaskChecked(editor) {
      const item = currentItem(editor);
      if (item) toggle(item);
    },
  },
  buttonState(editor, command) {
    if (!editor) return { disabled: true, pressed: false };
    if (command !== 'toggleTaskChecked') return { pressed: editor.isActive(command) };
    const item = currentItem(editor);
    return { disabled: !item, pressed: item?.dataset.checked === 'true' };
  },
  isActive: (editor, command) => command === 'toggleTaskChecked'
    ? currentItem(editor)?.dataset.checked === 'true' : !!focusedItem(editor) || editor.isListActive('task'),
  bind(editor, publish, typing, schema, notify) {
    const root = editor.el!;
    if (mounted.has(root)) return;
    mounted.add(root);
    const enabled = () => schema.blocks.get('li')?.task === listItem.task;
    const canEdit = () => enabled() && editor.isEditable && !typing.composing;

    root.addEventListener('focusin', event => {
      const selection = getSelection();
      // Firefox can place the initial caret outside the list, before its non-editable checkbox.
      if (event.target === root && selection?.anchorNode === root && !selection.anchorOffset && selection.isCollapsed) {
        const item = root.firstElementChild?.firstElementChild;
        if (item && checkbox(item) && canEdit()) selection.collapse(item, 1);
        return;
      }
      // A lingering text selection would return focus to the editor during normalization.
      if (!checkboxItem(event.target)) return;
      if (selection && root.contains(selection.anchorNode)) selection.removeAllRanges();
      notify();
    });
    root.addEventListener('focusout', event => {
      if (event.relatedTarget !== root && checkboxItem(event.target)) notify();
    });
    root.addEventListener('mousedown', event => {
      if (checkboxItem(event.target)) event.preventDefault();
    });
    root.addEventListener('click', event => {
      const item = checkboxItem(event.target);
      if (!item || event.defaultPrevented) return;
      if (!canEdit()) return event.preventDefault();
      editor.change(() => toggle(item));
    });
    root.addEventListener('keydown', event => {
      if (event.isComposing || event.defaultPrevented || event.key !== 'Enter' ||
          !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey || !canEdit() || !currentItem(editor)) return;
      event.preventDefault();
      editor.execute('toggleTaskChecked');
    });
    root.addEventListener('beforeinput', event => {
      const enter = event.inputType === 'insertParagraph';
      if (!enter && event.inputType !== 'deleteContentForward' && event.inputType !== 'deleteContentBackward') return;
      if (!event.cancelable || event.defaultPrevented || event.isComposing || !canEdit()) return;
      if (event.inputType === 'deleteContentForward') return joinNextTask(editor, event, schema.blockSelector);
      const selection = getSelection();
      if (selection?.rangeCount !== 1) return;
      const range = selection.getRangeAt(0);
      const item = taskAt(range.startContainer);
      if (!item || !root.contains(item)) return;
      const end = range.collapsed ? item : taskAt(range.endContainer);
      if (!end || end.parentNode !== item.parentNode) return;
      if (!enter) {
        if (!range.collapsed) return;
        const prefix = range.cloneRange();
        prefix.setStart(item, 0);
        if (prefix.toString() || prefix.cloneContents().querySelector('br,img')) return;
      }

      event.preventDefault();
      if (!enter || (item === end && !item.textContent && !item.querySelector('img,ul,ol'))) {
        editor.toggleList('task');
        return;
      }
      editor.change(() => splitTask(item, end, range, selection, schema.blockSelector));
      // Cancelling the native split also suppresses the browser's input event.
      typing.afterInput?.();
    });
    let active = true;
    function sync() {
      if (typing.composing || active === enabled()) return;
      active = enabled();
      if (active) return;
      const items = root.querySelectorAll(selector);
      for (const item of items) {
        item.removeAttribute('data-checked');
        checkbox(item)?.remove();
      }
      if (items.length) publish(true);
    }
    editor.subscribe(sync);
    root.addEventListener('compositionend', sync);
  },
};
