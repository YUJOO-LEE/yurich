import type { BlockSpec } from '../../core/types';

export const taskSelector = 'li[data-checked]';

export function checkbox(item: Element) {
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

export function renderTaskItem(item: Element) {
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

export function checkboxItem(target: EventTarget | null) {
  return target instanceof HTMLInputElement && target.parentElement?.matches(taskSelector) ? target.parentElement : null;
}

export const listItem: BlockSpec = {
  tag: 'li', type: 'listItem', normalize: renderTaskItem,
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
        renderTaskItem(item);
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
