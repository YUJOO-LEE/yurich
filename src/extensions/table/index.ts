import type { Extension } from '../../core/types';
import { cleanStructure, normalizeCell, readCell } from './cells';
import { addRow, commands } from './commands';
import { grid, isTableSize, mergeRegion, selectionGrid, splitTarget } from './grid';
import { adjacentCell, cellAt, cellRange, currentCell, focusCell, focusEnd, inputRange, prepareCells, selectionInTable } from './selection';

export type { TableSize } from './grid';

const bound = new WeakSet<HTMLElement>();
export const Table: Extension = {
  name: 'table',
  ownSelection: true,
  blocks: [
    { tag: 'table', type: 'table', structure: true, read: cleanStructure, table: { cellAt, inputRange, prepareCells, grid, focusEnd } },
    { tag: 'caption', type: 'tableCaption', structure: true, read: readCell, normalize: normalizeCell },
    { tag: 'tbody', type: 'tableBody', structure: true, read: cleanStructure },
    { tag: 'thead', type: 'tableHead', structure: true, read: cleanStructure },
    { tag: 'tfoot', type: 'tableFoot', structure: true, read: cleanStructure },
    { tag: 'tr', type: 'tableRow', structure: true, read: cleanStructure },
    { tag: 'td', type: 'tableCell', structure: true, read: readCell, normalize: normalizeCell },
    { tag: 'th', type: 'tableHeader', structure: true, read: readCell, normalize: normalizeCell },
  ],
  commands,
  buttonState(editor, command, value) {
    if (!editor) return { disabled: true };
    if (command === 'insertTable') return { disabled: selectionInTable(editor) || (value !== undefined && !isTableSize(value)) };
    return { disabled: !editor.isActive(command, value) };
  },
  isActive(editor, command, value) {
    if (command === 'mergeCells') return editor.isEditable && !!mergeRegion(editor, value);
    if (command === 'splitCell') return editor.isEditable && !!splitTarget(editor);
    return !!currentCell(editor);
  },
  bind(editor, _, typing, schema) {
    const root = editor.el!;
    if (bound.has(root)) return;
    bound.add(root);
    // Native IME replacement cannot be cancelled. Defer the rest until it commits.
    let commit: (() => void) | undefined;
    root.addEventListener('compositionstart', () => {
      commit = undefined;
      const selection = getSelection();
      if (!editor.isEditable || !schema.blocks.has('table') || !selection?.rangeCount) return;
      const range = selection.getRangeAt(0);
      if (root.contains(range.commonAncestorContainer)) commit = prepareCells(range)?.compose?.(root);
    }, true);
    root.addEventListener('compositionend', event => {
      if (typing.composing && event.data && schema.blocks.has('table')) commit?.();
      commit = undefined;
    }, true);
    root.addEventListener('beforeinput', event => {
      const selection = getSelection();
      if (!selection?.rangeCount) return;
      const range = selection.getRangeAt(0);
      if (range.collapsed) {
        if (!event.inputType.startsWith('delete')) return;
        const { startContainer: node, startOffset } = range;
        if (node instanceof Text && startOffset && startOffset < node.length) return;
        const target = event.getTargetRanges()[0];
        if (!target || target.startContainer === target.endContainer) return;
        const { startContainer, endContainer } = target;
        if (!(startContainer instanceof HTMLTableElement || endContainer instanceof HTMLTableElement) &&
            cellAt(startContainer) === cellAt(endContainer)) return;
      } else if (!cellRange(range)) return;
      if (event.defaultPrevented || !event.cancelable || event.isComposing || typing.composing ||
          !editor.isEditable || !schema.blocks.has('table') || !root.contains(range.commonAncestorContainer)) return;
      if (event.inputType === 'insertText' || event.inputType.startsWith('delete') ||
          event.inputType === 'insertParagraph' || event.inputType === 'insertLineBreak') {
        event.preventDefault();
        if (!range.collapsed) editor.replaceSelection(event.data ?? (event.inputType.startsWith('insert') ? '\n' : ''));
      }
    });
    root.addEventListener('keydown', event => {
      if ((event.key !== 'Tab' && event.key !== 'Backspace') || event.defaultPrevented || event.isComposing || typing.composing ||
          !editor.isEditable || event.altKey || event.ctrlKey || event.metaKey || !schema.blocks.has('table')) return;
      // WebKit skips beforeinput at the beginning of a cell.
      if (event.key === 'Backspace') {
        const selection = getSelection();
        if (!event.cancelable || selection?.rangeCount !== 1 || selection.anchorOffset) return;
        const range = selection.getRangeAt(0);
        if (range.collapsed && root.contains(range.startContainer) && cellAt(range.startContainer)) {
          typing.liftBlock?.(event, range);
        }
        return;
      }
      const context = currentCell(editor);
      if (!context) return;
      const target = adjacentCell(context.cell, context.row, context.table, event.shiftKey);
      if (target) {
        event.preventDefault();
        focusCell(target);
      } else if (!event.shiftKey) {
        const layout = selectionGrid(editor);
        if (!layout) return;
        event.preventDefault();
        editor.change(() => addRow(layout, layout.rows.length, 0));
      }
    });
  },
};
