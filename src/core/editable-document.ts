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
  let rootChanged = false;

  const eachBlock = (visit: (block: Element, entry: BlockCache) => void): void => {
    for (let block = root.firstElementChild; block; block = block.nextElementSibling) {
      let entry = cache.get(block);
      if (!entry) cache.set(block, entry = {});
      visit(block, entry);
    }
  };

  const markDirty = (node: Node): void => {
    dirty.add(node);
    cache.delete(node);
  };

  const collect = (records: MutationRecord[]): void => {
    for (const record of records) {
      if (record.target === root) {
        if (record.type === 'attributes') continue;
        dirty.add(root);
        rootChanged = true;
        record.addedNodes.forEach(markDirty);
        continue;
      }
      const block = topLevelChild(root, record.target);
      if (!block) continue;
      cache.delete(block);
      // A nonempty text edit leaves the block structure intact.
      dirty.add(!rootChanged && record.target.nodeValue ? record.target : block);
    }
  };

  const observer = new MutationObserver(records => {
    collect(records);
    onMutation();
  });

  observer.observe(root, { childList: true, subtree: true, characterData: true, attributes: true });

  const clearChanges = (checkRootNextTime = false): void => {
    dirty.clear();
    rootChanged = checkRootNextTime;
  };

  const replace = (source: string | DocumentFragment, schema: Schema, beforeReplace?: () => void): void => {
    const fragment = typeof source === 'string' ? parseHTML(source, schema) : sanitizeFragment(source.childNodes, schema);
    beforeReplace?.();
    root.textContent = '';
    root.appendChild(fragment);
  };

  return {
    root,
    normalizeChanges(schema: Schema, full = false): boolean {
      if (!full) {
        collect(observer.takeRecords());
        if (!dirty.size) return false;
      }
      normalize(root, schema, full ? undefined : dirty, full || rootChanged);
      const mutations = observer.takeRecords();
      if (!full) collect(mutations);
      clearChanges();
      return true;
    },
    invalidateCache(): void {
      cache = new WeakMap();
      rootChanged = true;
    },
    rawBlocks(): string[] {
      const blocks: string[] = [];
      // The HTML parser consumes the first newline after an opening pre tag.
      eachBlock((child, entry) => blocks.push(entry.raw ??= child.outerHTML.replace(/<pre\b[^>]*>\n/g, '$&\n')));
      return blocks;
    },
    getHTML(schema: Schema, sanitize: boolean): string {
      if (!sanitize) return root.innerHTML;
      let html = '';
      eachBlock((child, entry) => {
        html += entry.html ??= sanitizeNodes([child], schema);
      });
      return html;
    },
    getJSON(schema: Schema): DocumentJSON {
      const content: NodeJSON[] = [];
      eachBlock((child, entry) => {
        for (const node of entry.json ??= nodeToJSON(child, schema)) content.push(node);
      });
      return { type: 'doc', content };
    },
    replace,
    replaceBlocks(previous: string[], next: string[], schema: Schema): void {
      let start = 0;
      while (start < previous.length && previous[start] === next[start]) start++;
      let oldEnd = previous.length;
      let newEnd = next.length;
      while (oldEnd > start && newEnd > start && previous[oldEnd - 1] === next[newEnd - 1]) {
        oldEnd--;
        newEnd--;
      }

      const fragment = parseHTML(next.slice(start, newEnd).join(''), schema);
      for (let i = oldEnd - 1; i >= start; i--) root.children[i].remove();
      root.insertBefore(fragment, root.children.item(start));

      collect(observer.takeRecords());
      clearChanges(true);
    },
  };
};

export type EditableDocument = ReturnType<typeof createEditableDocument>;
