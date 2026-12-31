import { enclosingFormat } from '../formatting/blocks';
import { isListTag } from '../dom/nodes';
import { isolatePiece, wrapMark } from '../formatting/marks';
import { collapseAfter } from '../dom/selection';
import { canonicalSpec, type Schema } from '../document/schema';
import type { EditorInstance } from '../types';
import type { TypingMarks } from './events';

const blocks: Record<string, [tag: string, type: string]> = {
  '#': ['h1', 'heading'],
  '##': ['h2', 'heading'],
  '-': ['ul', 'unorderedList'],
  '1.': ['ol', 'orderedList'],
  '>': ['blockquote', 'blockquote'],
};

export const applyInputRule = (
  root: HTMLElement, editor: EditorInstance, schema: Schema, typing: TypingMarks, text: string, range: Range,
): void => {
  const { startContainer: node, startOffset: end } = range;
  if (!(node instanceof Text)) return;
  if (text.endsWith('*')) {
    const bold = canonicalSpec(schema.marks, 'strong');
    if (bold?.type !== 'bold' || !node.data.endsWith('**', end)) return;
    const value = /(?:^|[^*])\*\*([^*\r\n]+)\*\*$/.exec(node.data.slice(0, end))?.[1];
    if (!value || value.trim() !== value || enclosingFormat(node, root, ['code', 'pre', 'a', 'strong'])) return;
    editor.change(() => {
      const target = isolatePiece(node, end - value.length - 4, end);
      target.data = value;
      wrapMark(target, bold);
      collapseAfter(target.parentNode!);
      typing.pending = new Map(typing.pending).set(bold.tag, false);
    });
    return;
  }

  if (node.data[0] === '[') return schema.blocks.get('li')?.task?.input(editor, node, end);
  if (node.previousSibling || node.parentElement?.localName !== 'p' || node.parentElement.parentNode !== root) return;
  const [tag, type] = blocks[node.data.slice(0, end - 1)] ?? [];
  // TaskList also reads ordered and unordered lists without enabling their shortcuts.
  if (!tag || !schema.names.includes(type) || canonicalSpec(schema.blocks, tag)?.type !== type) return;
  editor.change(() => {
    if (isListTag(tag)) editor.toggleList(tag);
    else editor.setBlock(tag);
    node.deleteData(0, end);
    if (!node.length && !node.nextSibling) node.after(document.createElement('br'));
    getSelection()?.collapse(node.length ? node : node.parentNode, 0);
  });
};
