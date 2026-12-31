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

function addCheckbox(item: Element, checked: boolean, editing: boolean) {
  const input = item.ownerDocument.createElement('input');
  input.type = 'checkbox';
  input.contentEditable = 'false';
  if (editing) input.ariaLabelledByElements = [item];
  else {
    const name = taskName(item).trim();
    if (name) input.setAttribute('aria-label', name);
  }
  if (checked) input.defaultChecked = true;
  item.prepend(input);
}

function render(item: Element) {
  const state = item.getAttribute('data-checked');
  if (state === null) return;
  const checked = state === 'true';
  const input = item.firstChild;
  if (!(input instanceof HTMLInputElement) || input.type !== 'checkbox') return addCheckbox(item, checked, true);
  if (input.defaultChecked !== checked) input.defaultChecked = checked;
  if (input.checked !== checked) input.checked = checked;
}

function checkboxItem(target: EventTarget | null) {
  return target instanceof HTMLInputElement && target.parentElement?.matches(selector) ? target.parentElement : null;
}

function currentItem(editor: EditorInstance) {
  const focused = checkboxItem(document.activeElement);
  if (focused && editor.el?.contains(focused)) return focused;
  const selection = getSelection();
  if (selection?.rangeCount !== 1 || !editor.el?.contains(selection.focusNode)) return null;
  const node = selection.anchorNode;
  const item = (node instanceof Element ? node : node?.parentElement)?.closest('li');
  return item instanceof HTMLElement && item.matches(selector) && editor.el.contains(item) ? item : null;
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

function splitTask(item: HTMLElement, range: Range, selection: Selection) {
  if (range.startContainer === item && !range.startOffset) range.setStart(item, 1);
  range.deleteContents();
  range.setEnd(item, item.childNodes.length);
  const next = item.ownerDocument.createElement('li');
  next.dataset.checked = 'false';
  next.append(range.extractContents());
  const nested = next.firstElementChild;
  if (nested?.matches('ul,ol') && !nested.previousSibling?.textContent) item.append(...next.childNodes);
  item.after(next);
  for (const row of [item, next]) {
    render(row);
    const content = row.childNodes[1];
    const line = content instanceof HTMLParagraphElement ? content : row;
    if (!line.textContent && !line.querySelector('br,img,ul,ol')) line.append(document.createElement('br'));
    if (row === next) selection.collapse(line, line === row ? 1 : 0);
  }
}

const listItem: BlockSpec = {
  tag: 'li', type: 'listItem', normalize: render,
  taskInput(editor, node, end) {
    const parent = node.parentElement;
    if (!parent || node.previousSibling || parent.hasAttribute('data-checked')) return;
    if (parent.localName !== 'li' && (parent.localName !== 'p' || parent.parentNode !== editor.el)) return;
    const prefix = node.data.slice(0, end - 1);
    if (!/^\[[ \u00a0xX]?\]$/.test(prefix)) return;
    editor.change(() => {
      editor.toggleList('task');
      const item = node.parentElement!;
      item.dataset.checked = String(/x/i.test(prefix));
      node.deleteData(0, end);
      if (!node.length && !node.nextSibling) node.after(document.createElement('br'));
      render(item);
      getSelection()?.collapse(item, 1);
    });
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
  blocks: [{ tag: 'ul', type: 'unorderedList' }, listItem],
  commands: {
    toggleTaskList: editor => editor.toggleList('task'),
    toggleTaskChecked(editor) {
      const item = currentItem(editor);
      if (item) toggle(item);
    },
  },
  isActive: (editor, command) => command === 'toggleTaskChecked'
    ? currentItem(editor)?.dataset.checked === 'true' : editor.isListActive('task'),
  bind(editor, publish, typing, schema, notify) {
    const root = editor.el!;
    if (mounted.has(root)) return;
    mounted.add(root);
    const enabled = () => schema.blocks.get('li')?.taskInput === listItem.taskInput;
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
      if (checkboxItem(event.target)) notify();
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
      const item = currentItem(editor);
      const selection = getSelection();
      if (!item || !selection?.rangeCount) return;
      const range = selection.getRangeAt(0);
      if (!item.contains(range.commonAncestorContainer)) return;
      if (!enter) {
        if (!range.collapsed) return;
        const prefix = range.cloneRange();
        prefix.setStart(item, 0);
        if (prefix.toString() || prefix.cloneContents().querySelector('br,img')) return;
      }

      event.preventDefault();
      if (!enter || (!item.textContent && !item.querySelector('img,ul,ol'))) {
        editor.toggleList('task');
        return;
      }
      editor.change(() => splitTask(item, range, selection));
    }, true);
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
