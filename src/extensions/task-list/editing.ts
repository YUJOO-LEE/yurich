import type { EditorInstance } from '../../core/types';
import { checkbox, renderTaskItem, taskSelector } from './item';

// WebKit deletes the whole following task when Delete reaches its non-editable checkbox.
export function joinNextTask(editor: EditorInstance, event: InputEvent, blockSelector: string) {
  const target = event.getTargetRanges()[0];
  const next = target?.endContainer;
  if (!(next instanceof HTMLLIElement) || target.endOffset || !next.matches(taskSelector) ||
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

export function splitTask(item: HTMLElement, end: HTMLElement, range: Range, selection: Selection, blockSelector: string) {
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
    renderTaskItem(row);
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
