import type { Schema } from '../../core/document/schema';
import type { EditorInstance, Extension, MarkSpec } from '../../core/types';
import { isInlineMark, refreshSearch, withSource, type MentionItem, type SuggestionItems } from './extensions';

const validName = (value: unknown): value is string =>
  typeof value === 'string' && !!value.trim() && !/[\r\n\0]/.test(value);

function isMention(value: unknown): value is MentionItem {
  if (!value || typeof value !== 'object' || !('id' in value) || !('label' in value)) return false;
  return (validName(value.id) || Number.isFinite(value.id)) && validName(value.label);
}

const mentionMark: MarkSpec = {
  tag: 'span',
  type: 'mention',
  attrs: {
    'data-mention-id': value => value,
    contenteditable: () => 'false',
  },
};

const mention: Extension = {
  name: 'mention',
  bind: bindMention,
  atom: {
    blockSelector(blocks) {
      return [...blocks.keys()].map(tag => tag === 'span' ? 'span:not([contenteditable=false])' : tag).join();
    },
    read(el) {
      if (!(el instanceof HTMLSpanElement)) return;
      const text = el.firstChild;
      if (text instanceof Text && !text.nextSibling && text.data.startsWith('@') &&
          validName(text.data.slice(1)) && validName(el.getAttribute('data-mention-id'))) return mentionMark;
    },
  },
  commands: {
    insertMention(editor, value) {
      if (!isMention(value)) return;
      const span = editor.el!.ownerDocument.createElement('span');
      span.dataset.mentionId = String(value.id);
      span.textContent = '@' + value.label;
      editor.insertHTML(span.outerHTML);
    },
  },
};

function configure<T extends MentionItem>({ items }: { items: SuggestionItems<T> }): Extension {
  return withSource(mention, {
    trigger: '@', items, accepts: isMention,
    onSelect: (editor, item) => editor.execute('insertMention', item),
  });
}

export const Mention: Extension & { configure: typeof configure } = { ...mention, configure };

const selector = 'span[data-mention-id][contenteditable="false"]';

function unlock(token: Element) {
  // Moving the label before removal keeps a trailing caret after the name.
  token.before(...token.childNodes);
  token.remove();
}

function releaseAll(root: HTMLElement) {
  const tokens = root.querySelectorAll(selector);
  for (const token of tokens) unlock(token);
  return tokens.length;
}

function mentionAt(node: Node) {
  const element = node instanceof Text ? node.parentElement : node;
  return element instanceof HTMLElement && element.matches(selector) ? element : null;
}

function outsideMention(node: Node, offset: number): [Node, number] | undefined {
  const token = mentionAt(node);
  if (!token) return [node, offset];
  if (offset && node !== token && offset !== token.textContent.length) return;
  const parent = token.parentNode!;
  const index = Array.prototype.indexOf.call(parent.childNodes, token);
  return [parent, offset ? index + 1 : index];
}

// A drag can end at (span, 0) or (span, 1) while selecting only the adjacent text.
function alignSelection(root: HTMLElement) {
  const sel = root.ownerDocument.getSelection();
  if (sel?.rangeCount !== 1) return;
  const selected = sel.getRangeAt(0);
  if (selected.collapsed || !root.contains(selected.commonAncestorContainer)) return;
  const anchor = outsideMention(sel.anchorNode!, sel.anchorOffset);
  const focus = outsideMention(sel.focusNode!, sel.focusOffset);
  if (anchor && focus && (anchor[0] !== sel.anchorNode || focus[0] !== sel.focusNode)) {
    sel.setBaseAndExtent(...anchor, ...focus);
  }
}

const bound = new WeakSet<HTMLElement>();

function bindMention(
  editor: EditorInstance, publish: (removed: boolean) => void, typing: { composing?: boolean }, schema: Schema,
) {
  refreshSearch(editor);
  const root = editor.el!;
  if (bound.has(root)) return;
  bound.add(root);

  // Removing Mention must unlock existing names before the next edit, without adding an undo step.
  let enabled = true;
  const sync = () => {
    const active = !!schema.atom;
    if (active === enabled || typing.composing) return;
    enabled = active;
    schema.release = enabled ? undefined : releaseAll;
    if (!enabled && releaseAll(root)) publish(true);
  };
  editor.subscribe(sync);
  root.addEventListener('compositionend', sync);

  const selection = root.ownerDocument.getSelection();
  const range = (includeCaret = false) => {
    if (selection?.rangeCount !== 1) return;
    const current = selection.getRangeAt(0);
    if (current.collapsed && !includeCaret) return;
    if (enabled && root.contains(current.commonAncestorContainer)) return current;
  };

  const inline = (node: Node) => node !== root && node instanceof HTMLElement &&
    (node.matches(selector) || isInlineMark(editor, node));

  const remove = (selected: Range, token?: Element) => editor.change(() => {
    if (token) selected.selectNode(token);
    editor.replaceSelection('');
    let block = selected.startContainer;
    while (block instanceof Text || inline(block)) block = block.parentNode!;
    if (block instanceof HTMLElement && block !== root && !block.textContent && !block.querySelector('br,img')) {
      block.append(root.ownerDocument.createElement('br'));
      selection!.collapse(block, 0);
    }
  });

  const align = () => {
    if (enabled && editor.isEditable) alignSelection(root);
  };
  schema.align = align;
  root.addEventListener('cut', align, true);
  // Chromium checks whether typed characters can replace the selection before firing beforeinput.
  root.addEventListener('keydown', event => {
    if (!event.isComposing && event.key.length === 1 && !event.ctrlKey && !event.metaKey) align();
  }, true);

  // WebKit and Chromium add interchange line breaks around a copied non-editable span.
  const copy = (event: ClipboardEvent) => {
    if (event.defaultPrevented || !event.cancelable || !event.clipboardData ||
        (event.type === 'cut' && !editor.isEditable)) return;
    const selected = range();
    if (!selected) return;
    const ancestor = selected.commonAncestorContainer;
    const start = mentionAt(selected.startContainer);
    const end = mentionAt(selected.endContainer);
    if (!start && !end && (!(ancestor instanceof Element) || !ancestor.querySelector(selector))) return;

    // cloneContents omits shared containers. Sibling cells need a row, section and table to parse as HTML.
    let content: Node = selected.cloneContents();
    let parent = ancestor instanceof Text ? ancestor.parentNode! : ancestor;
    while (parent instanceof HTMLElement && parent !== root && (
      inline(parent) || parent.matches('tr,thead,tbody,tfoot,table') ||
      (parent === ancestor && parent.matches('ul,ol,blockquote'))
    )) {
      const wrapper = parent.cloneNode(false);
      wrapper.appendChild(content);
      content = wrapper;
      parent = parent.parentNode!;
    }
    const template = root.ownerDocument.createElement('template');
    template.content.append(content);
    const tokens = template.content.querySelectorAll(selector);
    if (!tokens.length) return;
    for (const token of tokens) {
      // A selection can end halfway through a read-only name.
      if ((token === tokens[0] && start && token.textContent !== start.textContent) ||
          (token === tokens[tokens.length - 1] && end && token.textContent !== end.textContent)) {
        token.replaceWith(token.textContent);
        continue;
      }
      for (const name of token.getAttributeNames()) {
        if (name !== 'data-mention-id' && name !== 'contenteditable') token.removeAttribute(name);
      }
    }
    event.preventDefault();
    event.clipboardData.setData('text/html', template.innerHTML);
    event.clipboardData.setData('text/plain', editor.getSelectedText());
    if (event.type === 'cut') remove(selected);
  };
  root.addEventListener('copy', copy);
  root.addEventListener('cut', copy);
  root.addEventListener('beforeinput', event => {
    if (event.defaultPrevented || !enabled || !editor.isEditable) return;
    const backward = event.inputType === 'deleteContentBackward';
    if (!backward && event.inputType !== 'deleteContentForward') {
      alignSelection(root);
      if (event.inputType !== 'insertCompositionText') return;
      // Chromium cannot finish IME replacement when the selection contains locked names.
      const selected = range();
      const scope = selected?.commonAncestorContainer;
      if (scope instanceof Element) {
        const tokens = [...scope.querySelectorAll(selector)].filter(token => selection!.containsNode(token, false));
        if (tokens.length) {
          for (const token of tokens) unlock(token);
          selection!.removeAllRanges();
          selection!.addRange(selected!);
        }
      }
      return;
    }
    const caret = range(true);
    if (!caret || !event.cancelable || event.isComposing) return;
    if (!caret.collapsed) return align();
    const { startContainer: node, startOffset: at } = caret;
    if (node instanceof Text && at !== (backward ? 0 : node.length)) return;
    let token: Node | null = node.childNodes.item(at - Number(backward));
    // An adjacent mention can sit just outside the caret's inline formatting, or inside its own.
    for (let edge = node; !token && (edge instanceof Text || inline(edge)); edge = edge.parentNode!) {
      token = backward ? edge.previousSibling : edge.nextSibling;
    }
    while (token instanceof HTMLElement && !token.matches(selector) && inline(token)) {
      token = backward ? token.lastChild : token.firstChild;
    }
    if (!(token instanceof HTMLElement) || !token.matches(selector)) return;
    event.preventDefault();
    remove(caret, token);
  }, true);
}
