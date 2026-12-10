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
  let rootChanged = false;

  const cached = (node: Node): BlockCache => {
    let entry = cache.get(node);
    if (!entry) {
      entry = {};
      cache.set(node, entry);
    }
    return entry;
  };

  const markDirty = (node: Node): void => {
    dirty.add(node);
    cache.delete(node);
  };

  const collect = (records: MutationRecord[]): void => {
    for (const record of records) {
      mutated = true;
      if (record.target === root) {
        rootChanged = true;
        record.addedNodes.forEach(markDirty);
        continue;
      }
      const block = topLevelChild(root, record.target);
      if (block) markDirty(block);
    }
  };

  const observer = new MutationObserver(records => {
    collect(records);
    onMutation();
  });

  const clearChanges = (checkRootNextTime = false): void => {
    dirty.clear();
    mutated = false;
    rootChanged = checkRootNextTime;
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

      normalize(root, schema, dirty, rootChanged);
      collect(observer.takeRecords());
      clearChanges();
      return true;
    },
    normalizeDocument(schema: Schema): void {
      normalize(root, schema);
      observer.takeRecords();
      clearChanges();
    },
    invalidateCache(): void {
      cache = new WeakMap();
      rootChanged = true;
    },
    rawBlocks(): string[] {
      return Array.from(root.children, child => (cached(child).raw ??= child.outerHTML));
    },
    getHTML(schema: Schema, sanitize: boolean): string {
      if (!sanitize) return root.innerHTML;
      let html = '';
      for (const child of root.children) html += cached(child).html ??= sanitizeNodes([child], schema);
      return html;
    },
    getJSON(schema: Schema): DocumentJSON {
      const content: NodeJSON[] = [];
      for (const child of Array.from(root.children)) {
        for (const node of cached(child).json ??= nodeToJSON(child, schema)) content.push(node);
      }
      return { type: 'doc', content };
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

      const after = root.children.item(oldEnd);
      let block = root.children.item(start);
      const fragment = parseHTML(next.slice(start, newEnd).join(''), schema);
      while (block && block !== after) {
        const sibling = block.nextElementSibling;
        block.remove();
        block = sibling;
      }
      root.insertBefore(fragment, after);

      collect(observer.takeRecords());
      clearChanges(true);
    },
  };
};

export type EditableDocument = ReturnType<typeof createEditableDocument>;
