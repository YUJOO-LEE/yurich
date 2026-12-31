import type { EditorInstance, Extension } from '../../core/types';
import { joinNextTask, splitTask } from './editing';
import { checkbox, checkboxItem, listItem, taskSelector } from './item';

function focusedItem(editor: EditorInstance) {
  const focused = checkboxItem(document.activeElement);
  return focused && editor.el?.contains(focused) ? focused : null;
}

function taskAt(node: Node | null) {
  const item = (node instanceof Element ? node : node?.parentElement)?.closest('li,table');
  return item instanceof HTMLLIElement && item.matches(taskSelector) ? item : null;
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
      const items = root.querySelectorAll(taskSelector);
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
