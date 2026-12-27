import type { EditorInstance, ImageHistory, ImageSpec } from '../core/types';
import type { ImageAttributes, ImageOptions } from '../image';
import { autoSize, createImage, dimension, emptyAlt, marker } from './attributes';

type Upload = {
  controller: AbortController;
  task?: Promise<void>;
};

type LocalFile = {
  id: string;
  file?: File;
  url?: string;
  clipboardUrl?: string;
  nodes: Set<HTMLImageElement>;
  result?: ImageAttributes;
  upload?: Upload;
  retained?: ImageHistory[number];
};

let nextId = 0;
const selector = 'img[' + marker + ']';
const aborted = () => new DOMException('Image upload cancelled', 'AbortError');

function release(item: LocalFile) {
  if (!item.url) return;
  URL.revokeObjectURL(item.url);
  item.url = undefined;
  item.nodes.clear();
}

function show(item: LocalFile, node: HTMLImageElement) {
  node.setAttribute(marker, item.id);
  node.src = item.url ??= URL.createObjectURL(item.file!);
  if (!node.hasAttribute('alt')) node.alt = '';
  item.nodes.add(node);
  return node;
}

// Width and height are a pair. Restoring an upload's fixed height would undo a drag.
function merge(node: Element, target: HTMLImageElement) {
  const width = dimension(node.getAttribute('width'));
  const height = dimension(node.getAttribute('height'));
  if (width || height || node.hasAttribute(autoSize)) {
    target.removeAttribute('width');
    target.removeAttribute('height');
    if (width) target.setAttribute('width', width);
    if (height) target.setAttribute('height', height);
  }
  const alt = node.getAttribute('alt');
  if (alt || node.hasAttribute(emptyAlt)) target.alt = alt ?? '';
  if (target.hasAttribute(marker)) {
    for (const key of [emptyAlt, autoSize]) target.toggleAttribute(key, node.hasAttribute(key));
  }
  return target;
}

// A host callback may ignore the signal or finish after its image has been removed.
function request<T>(signal: AbortSignal, run: () => Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const cancel = () => reject(aborted());
    if (signal.aborted) return cancel();
    signal.addEventListener('abort', cancel, { once: true });
    run().then(resolve, reject).finally(() => signal.removeEventListener('abort', cancel));
  });
}

async function transfer(group: LocalFile[], { upload, onError }: ImageOptions, signal: AbortSignal) {
  if (!upload) throw new Error('No image upload handler configured');
  try {
    const results = await request(signal, () => upload(group.map(item => item.file!), signal));
    if (!Array.isArray(results) || results.length !== group.length) throw new Error('Expected one upload result per file');
    return results;
  } catch (error) {
    if (!signal.aborted) for (const item of group) onError?.(error, item.file!);
    throw error;
  }
}

export function createUploads(
  editor: EditorInstance, doc: Document, canEdit: () => boolean, publish: () => void, history: ImageHistory,
  current: () => ImageSpec | undefined,
) {
  const root = editor.el!;
  const files = new Map<string, LocalFile>();
  const insertions: HTMLImageElement[][] = [];
  let unsubscribe: (() => void) | undefined;

  // Undo can recreate a preview under a new URL while the clipboard still holds the old one.
  function rememberClipboard() {
    for (const item of files.values()) if (item.url) item.clipboardUrl = item.url;
  }
  root.addEventListener('copy', rememberClipboard);
  root.addEventListener('cut', rememberClipboard);

  function refresh() {
    for (const [id, item] of files) {
      for (const node of item.nodes) if (!root.contains(node)) item.nodes.delete(node);
      if (item.nodes.size && root.isConnected && editor.isEditable) continue;
      if (!item.result) item.upload?.controller.abort();
      if (item.nodes.size) continue;
      release(item);
      // An undo snapshot can outlive the object URL. Search again only when that entry expires.
      if (item.retained && history.includes(item.retained)) continue;
      const token = marker + '="' + id + '"';
      item.retained = history.find(pair => pair.some(([blocks]) => blocks.some(block => block.includes(token))));
      if (!item.retained) files.delete(id);
    }
    if (!files.size) {
      unsubscribe?.();
      unsubscribe = undefined;
    }
  }

  async function sendGroup(group: LocalFile[], options: ImageOptions, signal: AbortSignal) {
    const results = await transfer(group, options, signal);
    if (signal.aborted) throw aborted();
    if (!canEdit() && editor.isEditable) {
      await new Promise<void>(resolve => {
        const done = () => {
          root.removeEventListener('compositionend', done);
          signal.removeEventListener('abort', done);
          resolve();
        };
        root.addEventListener('compositionend', done);
        signal.addEventListener('abort', done);
      });
      if (signal.aborted) throw aborted();
    }
    editor.change(() => {
      let changed = false;
      for (const [i, item] of group.entries()) {
        const value = results[i];
        const source = current()?.attrs.src;
        if (!source || signal.aborted) break;
        try {
          const result = typeof value === 'string' ? { src: value } : value;
          const remote = createImage(doc, result, source);
          if (!remote) throw new Error('Invalid image source');
          if (signal.aborted || current()?.attrs.src !== source) continue;
          for (const node of item.nodes) {
            if (!root.contains(node)) continue;
            const target = item.nodes.size === 1 ? remote : remote.cloneNode() as HTMLImageElement;
            merge(node, target);
            for (const key of [marker, emptyAlt, autoSize]) node.removeAttribute(key);
            for (const attr of target.attributes) node.setAttribute(attr.name, attr.value);
          }
          item.result = { ...result };
          item.file = undefined;
          release(item);
          changed = true;
        } catch (error) {
          if (!signal.aborted) options.onError?.(error, item.file!);
        }
      }
      if (changed) publish();
    });
    if (signal.aborted) throw aborted();
    if (group.some(item => !item.result)) throw new Error('Some images could not be uploaded');
  }

  function cancel() {
    insertions.length = 0;
    for (const item of files.values()) item.upload?.controller.abort();
  }

  async function send(nodes: Iterable<HTMLImageElement>, automatic = false) {
    const pending = new Set<LocalFile>();
    const tasks = new Set<Promise<void>>();
    for (const node of nodes) {
      const item = files.get(node.getAttribute(marker) ?? '');
      if (!item || !item.nodes.has(node) || !root.contains(node)) continue;
      const active = item.upload;
      if (!active || active.controller.signal.aborted) pending.add(item);
      // A synchronous upload callback can start a second save before sendGroup returns.
      else tasks.add(active.task ?? Promise.resolve().then(() => active.task));
    }
    if (pending.size) {
      const group = [...pending];
      const options = current()?.options;
      if (!options || !editor.isEditable || !root.isConnected) throw aborted();
      if (automatic && options.autoUpload === false) return;
      const upload: Upload = { controller: new AbortController() };
      for (const item of group) item.upload = upload;
      upload.task = sendGroup(group, options, upload.controller.signal).finally(() => {
        for (const item of group) if (item.upload === upload) item.upload = undefined;
      });
      tasks.add(upload.task);
    }
    await Promise.all(tasks);
  }

  return {
    preview(file: File, node = doc.createElement('img')) {
      const item: LocalFile = { id: String(++nextId), file, nodes: new Set() };
      show(item, node);
      files.set(item.id, item);
      unsubscribe ??= editor.subscribe(refresh);
      return node;
    },
    owns(node: HTMLImageElement) {
      return files.get(node.getAttribute(marker) ?? '')?.nodes.has(node);
    },
    restore(node: Element, paste?: boolean) {
      const item = files.get(node.getAttribute(marker) ?? '');
      if (!item) return;
      // Clipboard HTML is untrusted. A file ID alone must never grant access to a file.
      if (paste) {
        const src = node.getAttribute('src');
        if (!src || (src !== item.url && src !== item.clipboardUrl)) return;
        item.clipboardUrl = src;
      }
      const target = item.result ? createImage(node.ownerDocument, item.result, current()!.attrs.src)
        : show(item, node.ownerDocument.createElement('img'));
      if (!target) return;
      return merge(node, target);
    },
    html() {
      if (!root.querySelector(selector)) return;
      const copy = root.cloneNode(true) as HTMLElement;
      for (const node of copy.querySelectorAll(selector)) node.remove();
      return copy.innerHTML;
    },
    start(nodes: HTMLImageElement[]) {
      // The editor can still reject the edit if an image splits a grapheme at maxLength.
      insertions.push(nodes);
    },
    flush() {
      // Immediate failures are reported through onError. uploadPending retries them.
      while (insertions.length) void send(insertions.shift()!, true).catch(() => {});
    },
    async send() {
      if (!files.size) return;
      await send(root.querySelectorAll<HTMLImageElement>(selector));
      if (root.querySelector(selector)) throw new Error('There are still local images in the document');
    },
    cancel,
    destroy() {
      root.removeEventListener('copy', rememberClipboard);
      root.removeEventListener('cut', rememberClipboard);
      unsubscribe?.();
      cancel();
      for (const item of files.values()) release(item);
      files.clear();
    },
  };
}
