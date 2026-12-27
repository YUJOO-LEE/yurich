import type { EditorInstance, EditorSelection, Extension, ImageHistory, ImageSpec, InsertImages } from './core/types';
import { createImage, dimension, update } from './image/attributes';
import { createUploads } from './image/uploads';
import { bindResize } from './image/resize';

export type ImageAttributes = {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
};

/** Omitted fields stay unchanged. A null dimension returns to automatic sizing. */
export type ImageUpdate = {
  alt?: string;
  width?: number | null;
  height?: number | null;
};

type UploadResult = string | ImageAttributes;

export type ImageOptions = {
  /** Show corner handles by default. Disabling them keeps updateImage available. */
  resize?: boolean;
  allowSource?: (url: URL) => boolean;
  onError?: (error: unknown, file: File) => void;
  /** With an upload handler, defaults to true. Set false to wait for Image.uploadPending(editor). */
  autoUpload?: boolean;
  /** Return one result per file in input order, even for a single image. */
  upload?: (files: File[], signal: AbortSignal) => Promise<UploadResult[]>;
};

function selection(root: HTMLElement, sel = root.ownerDocument.getSelection()): Range | undefined {
  const range = sel?.rangeCount === 1 && sel.getRangeAt(0);
  if (range && root.contains(range.commonAncestorContainer)) return range;
}

// Firefox can refocus a blurred editor when normalization restores a stale selection.
function clearBlurredSelection(root: HTMLElement, sel = root.ownerDocument.getSelection()) {
  if (root.ownerDocument.activeElement !== root && sel && selection(root, sel)) sel.removeAllRanges();
}

function selectedImage(editor: EditorInstance, sel = editor.el?.ownerDocument.getSelection()): HTMLImageElement | undefined {
  const parent = sel?.anchorNode;
  if (!(parent instanceof Element) || !sel || parent !== sel.focusNode ||
      sel.rangeCount !== 1 || Math.abs(sel.anchorOffset - sel.focusOffset) !== 1) return;
  const node = parent.childNodes[Math.min(sel.anchorOffset, sel.focusOffset)];
  if (node instanceof HTMLImageElement && editor.el?.contains(node)) return node;
}

function dropRange(root: HTMLElement, event: DragEvent): Range | undefined {
  const { ownerDocument: doc } = root;
  const { clientX: x, clientY: y } = event;
  const point = doc.caretPositionFromPoint?.(x, y);
  const range = point ? doc.createRange() : doc.caretRangeFromPoint?.(x, y);
  if (point && range) range.setStart(point.offsetNode, point.offset);
  if (range && root.contains(range.startContainer)) return range;
}

type ImageBinding = {
  doc: Document;
  insert: InsertImages;
  uploads: ReturnType<typeof createUploads>;
  picker?: EditorSelection;
  resize?: ReturnType<typeof bindResize>;
  unbind: () => void;
};

const bindings = new WeakMap<EditorInstance, ImageBinding>();
const activeImage = (editor: EditorInstance) => editor.extensions.find(ext => ext.image)?.image;

function selectImage(image: Node) {
  const range = new Range();
  range.selectNode(image);
  const sel = getSelection();
  sel?.removeAllRanges();
  sel?.addRange(range);
}

function bind(
  editor: EditorInstance, canEdit: () => boolean, insert: InsertImages, publish: () => void, history: ImageHistory,
): ImageBinding {
  const existing = bindings.get(editor);
  if (existing) return existing;
  const root = editor.el!;
  const handle = (event: MouseEvent) => {
    if (!canEdit()) return;
    if (event.target instanceof HTMLImageElement && event.type === 'click') {
      root.focus();
      if (!root.contains(event.target)) return;
      selectImage(event.target);
      binding.resize?.refresh();
    }
    if (!(event instanceof DragEvent) || !event.dataTransfer) return;
    activeImage(editor)?.paste(editor, event.dataTransfer, event);
  };
  const events = ['click', 'dragover', 'drop'] as const;
  for (const type of events) root.addEventListener(type, handle);
  // Validate sources in an inert document before the browser can fetch them.
  const doc = root.ownerDocument.createElement('template').content.ownerDocument;
  const binding: ImageBinding = {
    doc, insert,
    uploads: createUploads(editor, doc, canEdit, () => {
      clearBlurredSelection(root);
      publish();
    }, history, () => activeImage(editor)),
    unbind() {
      binding.picker = undefined;
      binding.resize?.unbind();
      binding.uploads.destroy();
      for (const type of events) root.removeEventListener(type, handle);
      bindings.delete(editor);
    },
  };
  bindings.set(editor, binding);
  return binding;
}

function insert(editor: EditorInstance, range: Range, fragment: DocumentFragment): void {
  const root = editor.el!;
  const doc = root.ownerDocument;
  const sel = doc.getSelection();
  clearBlurredSelection(root, sel);
  const current = selection(root, sel);
  const focus = current === range || (!!current && current.compareBoundaryPoints(Range.START_TO_START, range) === 0 &&
    current.compareBoundaryPoints(Range.END_TO_END, range) === 0);
  const saved = current && !focus && current.cloneRange();
  const backward = saved && sel?.anchorNode === saved.endContainer && sel.anchorOffset === saved.endOffset;
  // A block join moves the surviving text out of its old parent, detaching live range boundaries.
  const trailing = saved && saved.collapsed && range.startContainer !== range.endContainer
    ? textBoundary(saved.startContainer, saved.startOffset) : null;
  if (!root.firstChild) range.setStart(root.appendChild(doc.createElement('p')), 0);
  bindings.get(editor)!.insert(range, fragment, focus);
  if (!saved || !sel) return;
  if (trailing && root.contains(trailing.node)) {
    sel.collapse(trailing.node, Math.max(0, trailing.node.length - trailing.remaining));
    return;
  }
  // WebKit can leave the visible caret in the first half of a split text node.
  const { startContainer, startOffset, endContainer, endOffset } = saved;
  if (backward) sel.setBaseAndExtent(endContainer, endOffset, startContainer, startOffset);
  else sel.setBaseAndExtent(startContainer, startOffset, endContainer, endOffset);
}

function textBoundary(node: Node, offset: number) {
  while (offset && node instanceof Element) {
    node = node.childNodes[offset - 1];
    offset = node instanceof Text ? node.length : node.childNodes.length;
  }
  if (node instanceof Text) return { node, remaining: node.length - offset };
}

const isImageFile = (value: unknown): value is File => value instanceof File && value.type.startsWith('image/');

function imageFiles(data: DataTransfer) {
  const files: File[] = [];
  for (const file of data.files) {
    if (isImageFile(file)) files.push(file);
  }
  if (files.length) return files;
  for (const item of data.items ?? []) {
    if (item.kind !== 'file') continue;
    const file = item.getAsFile();
    if (isImageFile(file)) files.push(file);
  }
  return files;
}

function pickImage(editor: EditorInstance) {
  const root = editor.el!;
  if (!root.isConnected) return;
  editor.focus();
  const binding = bindings.get(editor);
  const saved = editor.getSelection();
  if (!binding || !saved || !editor.isEditable) return;
  binding.picker = saved;
  const input = root.ownerDocument.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.multiple = true;
  input.onchange = input.oncancel = event => {
    if (binding.picker !== saved || !editor.restoreSelection(saved)) return;
    // Focus handlers can change the upload policy or open a new picker.
    if (event.type !== 'change' || binding.picker !== saved) return;
    binding.picker = undefined;
    if (input.files?.length) editor.execute('uploadImage', input.files);
  };
  input.click();
}

function uploadMode({ upload, autoUpload = true }: ImageOptions) {
  if (!upload) return 'local';
  return autoUpload ? 'auto' : 'manual';
}

function configure(options: ImageOptions): Extension {
  const { allowSource } = options;
  const mode = uploadMode(options);

  function addFiles(editor: EditorInstance, files: File[], range?: Range): boolean {
    if (!range || !files.length) return false;
    const binding = bindings.get(editor)!;
    const fragment = binding.doc.createDocumentFragment();
    const previews = files.map(file => binding.uploads.preview(file));
    fragment.append(...previews);
    const replacing = !range.collapsed && selectedImage(editor);
    insert(editor, range, fragment);
    if (replacing) selectImage(previews[previews.length - 1]);
    if (mode === 'auto') binding.uploads.start(previews);
    return true;
  }

  function source(value: string | null): string | null {
    if (!value || !/^https?:\/\//i.test(value) || /[\r\n\t]/.test(value)) return null;
    let url: URL;
    try {
      url = new URL(value);
    } catch {
      return null;
    }
    return !url.username && !url.password && (!allowSource || allowSource(url)) ? value : null;
  }

  const attrs: ImageSpec['attrs'] = { src: source, alt: value => value ?? '', width: dimension, height: dimension };

  function readAttributes(node: Element, local = false) {
    const src = local ? null : source(node.getAttribute('src'));
    if (!src && !local) return;
    const alt = node.getAttribute('alt') ?? '';
    const values: Record<string, string> = src ? { src, alt } : { alt };
    for (const key of ['width', 'height']) {
      const size = dimension(node.getAttribute(key));
      if (size) values[key] = size;
    }
    return values;
  }

  return {
    name: 'image',
    image: {
      tag: 'img',
      type: 'image',
      options,
      attrs,
      read(node, parent, schema, context) {
        let image = context && schema.preview?.restore(node, context.html !== undefined);
        if (!image) {
          const attributes = readAttributes(node, !!context?.images);
          if (!attributes) return;
          image = parent.ownerDocument.createElement('img');
          for (const [key, value] of Object.entries(attributes)) image.setAttribute(key, value);
        }
        context?.images?.push(image);
        parent.appendChild(image);
      },
      json(node, output, marks) {
        const attributes = readAttributes(node);
        if (attributes) output.push({ type: 'image', attrs: attributes, ...(marks.length && { marks }) });
      },
      sync(editor, schema, canEdit, beforeRemove, composing, insert, publish, history) {
        // Changing image policy must not commit an intermediate IME syllable to history.
        if (composing) {
          schema.resume ??= () => {
            schema.resume = undefined;
            this.sync(editor, schema, canEdit, beforeRemove, false, insert, publish, history);
          };
          return;
        }
        const next = schema.image;
        if (next) {
          const binding = bind(editor, canEdit,
            (range, fragment, focus) => insert(range, fragment, schema, focus), publish, history);
          if (binding.picker && mode !== uploadMode(next.options)) binding.picker = undefined;
          schema.preview = binding.uploads;
          const { resize = true } = next.options;
          if (resize && !binding.resize) {
            const sel = editor.el!.ownerDocument.getSelection();
            binding.resize = bindResize(editor, () => canEdit() ? selectedImage(editor, sel) : undefined);
          } else if (!resize && binding.resize) {
            binding.resize.unbind();
            binding.resize = undefined;
          }
        } else {
          bindings.get(editor)?.unbind();
          schema.preview = undefined;
        }
        if (next === this || (next && !allowSource && !next.options.allowSource)) return;
        let removed = false;
        for (const node of editor.el!.querySelectorAll('img')) {
          if (next && (bindings.get(editor)?.uploads.owns(node) || next.attrs.src(node.getAttribute('src'), node))) continue;
          if (!removed) {
            clearBlurredSelection(editor.el!);
            beforeRemove();
          }
          node.remove();
          removed = true;
        }
        if (removed) publish(true);
      },
      cancel(editor, destroy) {
        const binding = bindings.get(editor);
        if (!binding) return;
        if (destroy) return binding.unbind();
        binding.picker = undefined;
        binding.resize?.close();
        binding.uploads.cancel();
      },
      paste(editor, data, context) {
        if (!data.types.includes('Files')) return false;
        if (context instanceof DragEvent && context.type === 'dragover') {
          context.preventDefault();
          return false;
        }
        const root = editor.el!;
        const files = imageFiles(data);
        if (!files.length) return false;
        if (context instanceof DragEvent) {
          editor.change(() => addFiles(editor, files, dropRange(root, context)));
          return true;
        }
        // A clipboard may expose the same pictures as both HTML and image files.
        if (context.html && /<img\b/i.test(context.html)) {
          const { uploads } = bindings.get(editor)!;
          const images: HTMLImageElement[] = [];
          context.images = images;
          context.fallback = () => images.length !== files.length && addFiles(editor, files, selection(root));
          context.finish = () => {
            // Keep the original indices when maxLength clips a photo or a local copy shares an upload.
            const previews: HTMLImageElement[] = [];
            images.forEach((node, i) => {
              if (root.contains(node) && !node.hasAttribute('src')) previews.push(uploads.preview(files[i], node));
            });
            if (mode === 'auto' && previews.length) uploads.start(previews);
          };
          return false;
        }
        return addFiles(editor, files, selection(root));
      },
    },
    commands: {
      pickImage,
      insertImage(editor, value) {
        const root = editor.el!;
        const range = selection(root);
        if (!range) return;
        const doc = bindings.get(editor)!.doc;
        // A live range can move into a new document if allowSource calls setHTML.
        const first = root.firstChild;
        const image = createImage(doc, value, attrs.src);
        if (!image || !editor.isEditable || activeImage(editor)?.attrs !== attrs) return;
        if (first !== root.firstChild || !root.contains(range.commonAncestorContainer)) return;
        const fragment = doc.createDocumentFragment();
        fragment.append(image);
        insert(editor, range, fragment);
      },
      uploadImage(editor, file) {
        const files = file instanceof FileList ? Array.from(file) : Array.isArray(file) ? file : [file];
        addFiles(editor, files.filter(isImageFile), selection(editor.el!));
      },
      updateImage(editor, value) {
        const image = selectedImage(editor);
        if (image && value && typeof value === 'object') update(image, value);
      },
      removeImage: editor => selectedImage(editor)?.remove(),
    },
    isActive: editor => !!selectedImage(editor),
  };
}

export const Image = /* @__PURE__ */ Object.assign(configure({}), {
  configure,
  /** Upload remaining local files together and wait for any uploads already in progress. */
  async uploadPending(editor: EditorInstance): Promise<void> {
    await bindings.get(editor)?.uploads.send();
  },
});
