import { parseHTMLDocument } from './html-parser';
import { topLevelChild } from './dom';
import { measureCharacters, wordCount } from './count';
import { normalize } from './normalize';
import { historyFragment, sanitizeFragment, sanitizeNodes } from './sanitize';
import type { Schema } from './schema';
import { nodesToJSON, plainText } from './serialize';
import type { NodeJSON } from './types';

type Counts = { characters?: number; words?: number };
type BlockCache = Counts & { raw?: string; html?: string; json?: NodeJSON[]; text?: string };

// The HTML parser consumes the first newline after an opening pre tag.
export const historyHTML = (blocks: string[]) => blocks.join('').replace(/<pre\b[^>]*>\n/g, '$&\n');

export const createEditableDocument = (root: HTMLElement, onMutation: () => void) => {
  let cache = new WeakMap<Node, BlockCache>();
  // null records a text-only edit that needs a history entry but no DOM repair.
  const dirty = new Set<Node | null>();
  let previousSelector: string | false = false;
  let totals: Counts & { text?: string } = {};

  const eachBlock = (visit: (block: Element, entry: BlockCache) => void): void => {
    for (let block = root.firstElementChild; block; block = block.nextElementSibling) {
      let entry = cache.get(block);
      if (!entry) cache.set(block, entry = {});
      visit(block, entry);
    }
  };

  const collect = (records: MutationRecord[] = observer.takeRecords()): void => {
    for (const record of records) {
      if (record.target === root) {
        if (record.type !== 'childList') continue;
        dirty.add(root);
        for (const node of record.addedNodes) {
          dirty.add(node);
          cache.delete(node);
        }
        continue;
      }
      const block = topLevelChild(root, record.target);
      if (!block) continue;
      cache.delete(block);
      dirty.add(record.target.nodeValue ? null : block);
    }
  };

  const observer = new MutationObserver(records => {
    collect(records);
    onMutation();
  });

  observer.observe(root, { childList: true, subtree: true, characterData: true, attributes: true });

  // Reading from an input handler must not split typing into separate undo steps.
  const pending = (): boolean => {
    if (!dirty.size) {
      collect();
      if (dirty.size) queueMicrotask(onMutation);
    }
    return !!dirty.size;
  };

  const finishChanges = (full?: boolean): void => {
    if (full) observer.takeRecords();
    else collect();
    dirty.clear();
    totals = {};
    previousSelector = false;
  };

  return {
    collect,
    normalize(schema: Schema, full = false): boolean {
      if (!full) {
        collect();
        if (!dirty.size) return false;
      }
      normalize(root, schema, dirty, full, previousSelector);
      finishChanges(full);
      return true;
    },
    invalidate(selector: string | false): void {
      cache = new WeakMap();
      totals = {};
      previousSelector = selector || previousSelector;
    },
    blocks(): string[] {
      const blocks: string[] = [];
      eachBlock((child, entry) => blocks.push(entry.raw ??= child.outerHTML));
      return blocks;
    },
    getText(schema: Schema): string {
      if (pending()) totals.text = undefined;
      return totals.text ??= plainText(root, schema, undefined, undefined, '');
    },
    count(schema: Schema, byWord = false): number {
      const measure = byWord ? wordCount : measureCharacters;
      const key = byWord ? 'words' : 'characters';
      if (pending() || previousSelector) return measure(plainText(root, schema));
      if (totals[key] != null) return totals[key];
      let total = 0;
      eachBlock((block, entry) => {
        const value = entry.text ??= plainText(block, schema);
        total += entry[key] ??= measure(value);
        // The separator between two blocks forms one grapheme with a preceding CR.
        if (!byWord && block.nextSibling && !value.endsWith('\r')) total++;
      });
      return totals[key] = total;
    },
    getHTML(schema: Schema, sanitize: boolean): string {
      if (!sanitize) return schema.preview?.html() ?? root.innerHTML;
      let html = '';
      eachBlock((child, entry) => {
        html += entry.html ??= sanitizeNodes([child], schema);
      });
      return html;
    },
    getJSON(schema: Schema): NodeJSON[] {
      const content: NodeJSON[] = [];
      eachBlock((child, entry) => {
        content.push(...(entry.json ??= nodesToJSON([child], schema)));
      });
      return content;
    },
    replace(source: string | DocumentFragment, schema: Schema, beforeReplace?: () => void): void {
      const fragment = sanitizeFragment(source, schema);
      beforeReplace?.();
      previousSelector = false;
      root.textContent = '';
      root.append(fragment);
    },
    restore(previous: string[], next: string[], schema: Schema, selector: string): boolean {
      let start = 0;
      let oldEnd = previous.length;
      let newEnd = next.length;
      // Unedited neighbors may still contain marks disabled since the last restore.
      if (!previousSelector) {
        while (start < previous.length && previous[start] === next[start]) start++;
        while (oldEnd > start && newEnd > start && previous[oldEnd - 1] === next[newEnd - 1]) {
          oldEnd--;
          newEnd--;
        }
      }

      const body = parseHTMLDocument(historyHTML(next.slice(start, newEnd))).body;
      const fragment = historyFragment(body, schema, selector);
      // Unwrapping a disabled mark can leave adjacent text nodes that serialize as one.
      fragment.normalize();
      // A blur handler may read or replace the entire document. Run it before the first removal.
      const active = document.activeElement;
      if (active !== root && root.contains(active)) {
        root.focus();
        if (!root.contains(active)) return false;
      }
      while (oldEnd > start) root.children[--oldEnd].remove();
      root.insertBefore(fragment, root.children.item(start));

      // Removing a focused node can trigger edits in a surviving block.
      finishChanges();
      return true;
    },
  };
};

export type EditableDocument = ReturnType<typeof createEditableDocument>;
