import { topLevelChild } from './dom';
import { normalize } from './normalize';
import { parseHTML, sanitizeFragment, sanitizeNodes } from './sanitize';
import type { Schema } from './schema';
import { nodeToJSON } from './serialize';
import type { DocumentJSON, NodeJSON } from './types';

type BlockCache = { raw?: string; html?: string; json?: NodeJSON[] };

export const createEditableDocument = (root: HTMLElement, onMutation: () => void) => {
  let cache = new WeakMap<Node, BlockCache>();
  const dirty = new Set<Node>();
  let mutated = false;

  const cached = (node: Node): BlockCache => {
    let entry = cache.get(node);
    if (!entry) {
      entry = {};
      cache.set(node, entry);
    }
    return entry;
  };

  const collect = (records: MutationRecord[]): void => {
    for (const record of records) {
      mutated = true;
      if (record.target === root) {
        record.addedNodes.forEach(node => dirty.add(node));
        continue;
      }
      const block = topLevelChild(root, record.target);
      if (block) {
        dirty.add(block);
        cache.delete(block);
      }
    }
  };

  const observer = new MutationObserver(records => {
    collect(records);
    onMutation();
  });

  const clearChanges = (): void => {
    dirty.clear();
    mutated = false;
  };

  const replace = (source: string | DocumentFragment, schema: Schema): void => {
    const fragment = typeof source === 'string' ? parseHTML(source, schema) : sanitizeFragment(source.childNodes, schema);
    root.textContent = '';
    root.appendChild(fragment);
  };

  return {
    root,
    observe(): void {
      observer.observe(root, { childList: true, subtree: true, characterData: true, attributes: true });
    },
    normalizeChanges(schema: Schema, composing: boolean): boolean {
      collect(observer.takeRecords());
      if (!mutated || composing) return false;

      normalize(root, schema, dirty);
      collect(observer.takeRecords());
      clearChanges();
      return true;
    },
    normalizeDocument(schema: Schema): void {
      normalize(root, schema, Array.from(root.childNodes));
      observer.takeRecords();
      clearChanges();
    },
    invalidateCache(): void {
      cache = new WeakMap();
    },
    rawBlocks(): string[] {
      return Array.from(root.children, child => (cached(child).raw ??= child.outerHTML));
    },
    getHTML(schema: Schema, sanitize: boolean): string {
      if (!sanitize) return root.innerHTML;
      return Array.from(root.children, child => (cached(child).html ??= sanitizeNodes([child], schema))).join('');
    },
    getJSON(schema: Schema): DocumentJSON {
      return {
        type: 'doc',
        content: Array.from(root.children).flatMap(child => (cached(child).json ??= nodeToJSON(child, schema))),
      };
    },
    replace,
    replaceBlocks(previous: string[], next: string[], schema: Schema): void {
      let start = 0;
      while (start < previous.length && start < next.length && previous[start] === next[start]) start++;
      let oldEnd = previous.length;
      let newEnd = next.length;
      while (oldEnd > start && newEnd > start && previous[oldEnd - 1] === next[newEnd - 1]) {
        oldEnd--;
        newEnd--;
      }

      const nodes = Array.from(root.children);
      const fragment = parseHTML(next.slice(start, newEnd).join(''), schema);
      nodes.slice(start, oldEnd).forEach(node => node.remove());
      root.insertBefore(fragment, nodes[oldEnd] ?? null);

      collect(observer.takeRecords());
      clearChanges();
    },
  };
};

export type EditableDocument = ReturnType<typeof createEditableDocument>;
