import type { EditorInstance, Extension, MarkSpec } from '../core/types';
import { refreshSearch, withSource, type MentionItem, type SuggestionItems } from './extensions';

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
  atom(el) {
    if (!(el instanceof HTMLSpanElement)) return;
    const text = el.firstChild;
    if (text instanceof Text && !text.nextSibling && text.data.startsWith('@') &&
        validName(text.data.slice(1)) && validName(el.getAttribute('data-mention-id'))) return mentionMark;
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

const bound = new WeakSet<HTMLElement>();
const selector = 'span[data-mention-id][contenteditable="false"]';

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

function bindMention(editor: EditorInstance, publish: (removed: boolean) => void, typing: { composing?: boolean }) {
  refreshSearch(editor);
  const root = editor.el!;
  if (bound.has(root)) return;
  bound.add(root);

  // Removing Mention must unlock existing names before the next edit, without adding an undo step.
  let extensions = editor.extensions;
  let enabled = true;
  const sync = () => {
    if (extensions === editor.extensions || typing.composing) return;
    extensions = editor.extensions;
    const active = extensions.some(ext => ext.bind === bindMention);
    if (active === enabled) return;
    enabled = active;
    if (enabled) return;
    const tokens = root.querySelectorAll(selector);
    for (const token of tokens) {
      token.removeAttribute('data-mention-id');
      token.removeAttribute('contenteditable');
    }
    if (tokens.length) publish(true);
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
    (node.matches(selector) || editor.extensions.some(ext => ext.marks?.some(mark => mark.tag === node.localName)));

  const remove = (selected: Range, token?: Element) => editor.change(() => {
    if (token) selected.selectNode(token);
    editor.replaceSelection('');
    let parent = selected.startContainer;
    while (parent instanceof HTMLElement && parent !== root && !parent.firstChild) {
      if (!inline(parent)) {
        parent.append(root.ownerDocument.createElement('br'));
        break;
      }
      parent.remove();
      parent = selected.startContainer;
    }
  });

  // A drag may end at (span, 0) or (span, 1) while selecting only the adjacent text.
  const alignSelection = () => {
    const selected = range();
    if (!selected || !editor.isEditable) return;
    const { startContainer, startOffset, endContainer, endOffset } = selected;
    const start = outsideMention(startContainer, startOffset);
    const end = outsideMention(endContainer, endOffset);
    if (start && end && (start[0] !== startContainer || end[0] !== endContainer)) {
      selection!.setBaseAndExtent(...start, ...end);
    }
  };
  root.addEventListener('paste', alignSelection, true);
  root.addEventListener('cut', alignSelection, true);
  // Chromium checks whether typed characters can replace the selection before firing beforeinput.
  root.addEventListener('keydown', event => {
    if (!event.isComposing && event.key.length === 1 && !event.ctrlKey && !event.metaKey) alignSelection();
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

    // cloneContents omits formatting shared by both ends of the selection.
    let content: Node = selected.cloneContents();
    for (let mark = ancestor instanceof Text ? ancestor.parentNode! : ancestor; inline(mark); mark = mark.parentNode!) {
      const wrapper = mark.cloneNode(false);
      wrapper.appendChild(content);
      content = wrapper;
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
    if (event.defaultPrevented) return;
    const backward = event.inputType === 'deleteContentBackward';
    if (!backward && event.inputType !== 'deleteContentForward') return alignSelection();
    const caret = range(true);
    if (!caret || !event.cancelable || event.isComposing || !editor.isEditable) return;
    if (!caret.collapsed) return alignSelection();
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
