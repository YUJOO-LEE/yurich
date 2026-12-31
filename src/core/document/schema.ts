import type { BlockSpec, Extension, MarkSpec } from '../types';
import { isAllowedTag, isDroppedTag, validatedMarkAttributes } from '../html/policy';

type Resolved<T> = T & { tags: string[] };
export type ResolvedMark = Resolved<MarkSpec>;

export type Schema = {
  /** Keyed by tag and by alias */
  marks: ReadonlyMap<string, ResolvedMark>;
  /** @internal Resolve non-editable content before formatting with the same tag. */
  atom?: Extension['atom'];
  /** @internal Shared inline lookup for serialization and sanitization. */
  mark(el: Element): MarkSpec | undefined;
  /** @internal Resolve non-editable boundaries before changing the selection. */
  align?: () => void;
  /** @internal Release atoms recorded before their extension was disabled. */
  release?: (body: HTMLElement) => void;
  blocks: ReadonlyMap<string, BlockSpec>;
  /** @internal Supplied by the optional table extension. */
  table?: BlockSpec['table'];
  /** @internal Supplied by the optional image extension. */
  image?: Extension['image'];
  /** @internal Apply a pending image policy when composition ends. */
  resume?: () => void;
  /** @internal Restore local files from history or a verified same-editor paste. */
  preview?: {
    restore: (image: Element, paste?: boolean) => HTMLImageElement | undefined;
    html: () => string | undefined;
    flush: () => void;
  };
  blockStyles: ReadonlyMap<string, ReadonlySet<string>>;
  blockSelector: string;
  /** @internal Tags and inline resolver affecting the normalized DOM. */
  tags: (string | Extension['atom'])[];
  /** @internal Extension names and style rules used to refresh subscriber snapshots. */
  names: string[];
  readonly isDroppedTag: typeof isDroppedTag;
  readonly markAttributes: typeof validatedMarkAttributes;
};

// The browser starts lines as <div> in some cases; both are the paragraph every editor has
const PARAGRAPH: BlockSpec = { tag: 'p', type: 'paragraph', aliases: ['div'] };

export const createSchema = (extensions: Extension[]): Schema => {
  const marks = new Map<string, ResolvedMark>();
  const blocks = new Map<string, Resolved<BlockSpec>>();
  const blockStyles = new Map<string, ReadonlySet<string>>();

  const add = <T extends MarkSpec | BlockSpec>(map: Map<string, Resolved<T>>, spec: T): void => {
    // Custom elements may be read as aliases, but never created by the editor.
    if (spec.tag.includes('-') || !isAllowedTag(spec.tag)) return;
    const tags = [spec.tag, ...(spec.aliases?.filter(isAllowedTag) ?? [])];
    const validated = { ...spec, tags };
    for (const tag of tags) map.set(tag, validated);
  };

  const names = extensions.map(ext => ext.name);
  let image: Extension['image'];
  let atom: Extension['atom'];
  add(blocks, PARAGRAPH);
  for (const ext of extensions) {
    image ??= ext.image;
    atom ??= ext.atom;
    ext.marks?.forEach(spec => add(marks, spec));
    ext.blocks?.forEach(spec => {
      if (!blocks.get(spec.tag)?.read) add(blocks, spec);
    });
    for (const [property, values] of Object.entries(ext.blockStyles ?? {})) {
      names.push(property, ...values);
      blockStyles.set(property, new Set(values));
    }
  }

  return {
    marks, blocks, blockStyles, names,
    blockSelector: atom?.blockSelector(blocks) ?? [...blocks.keys()].join(),
    tags: [...marks.keys(), atom, ...blocks.keys()],
    image, atom, table: blocks.get('table')?.table,
    mark: el => atom?.read(el) ?? marks.get(el.localName),
    isDroppedTag, markAttributes: validatedMarkAttributes,
  };
};

export const canonicalSpec = <T extends MarkSpec | BlockSpec>(specs: ReadonlyMap<string, T>, tag: string) => {
  const spec = specs.get(tag);
  return spec?.tag === tag ? spec : undefined;
};

export const blockSpec = (node: Node, schema: Schema): BlockSpec | undefined =>
  node instanceof HTMLElement && !schema.atom?.read(node) ? schema.blocks.get(node.localName) : undefined;

export const isBlock = (node: Node, schema: Schema): node is HTMLElement => !!blockSpec(node, schema);

export const endsBlock = (node: Node, schema: Schema): boolean =>
  !node.nextSibling && (!node.parentNode || isBlock(node.parentNode, schema) || endsBlock(node.parentNode, schema));
