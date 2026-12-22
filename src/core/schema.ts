import type { BlockSpec, Extension, MarkSpec } from './types';
import { isAllowedTag, isDroppedTag, validatedMarkAttributes } from './html-policy';

export type Schema = {
  /** Keyed by tag and by alias */
  marks: ReadonlyMap<string, MarkSpec>;
  blocks: ReadonlyMap<string, BlockSpec>;
  blockStyles: ReadonlyMap<string, ReadonlySet<string>>;
  blockSelector: string;
  readonly isDroppedTag: typeof isDroppedTag;
  readonly markAttributes: typeof validatedMarkAttributes;
};

// The browser starts lines as <div> in some cases; both are the paragraph every editor has
const PARAGRAPH: BlockSpec = { tag: 'p', type: 'paragraph', aliases: ['div'] };

export const createSchema = (extensions: Extension[]): Schema => {
  const marks = new Map<string, MarkSpec>();
  const blocks = new Map<string, BlockSpec>();
  const blockStyles = new Map<string, ReadonlySet<string>>();

  const add = <T extends MarkSpec | BlockSpec>(map: Map<string, T>, spec: T): void => {
    // Custom elements may be read as aliases, but never created by the editor.
    if (!isAllowedTag(spec.tag) || spec.tag.includes('-')) return;
    const aliases = spec.aliases?.filter(isAllowedTag);
    const validated = { ...spec, aliases };
    for (const tag of [validated.tag, ...(aliases ?? [])]) map.set(tag, validated);
  };

  add(blocks, PARAGRAPH);
  for (const ext of extensions) {
    ext.marks?.forEach(spec => add(marks, spec));
    ext.blocks?.forEach(spec => add(blocks, spec));
    for (const [property, values] of Object.entries(ext.blockStyles ?? {})) {
      blockStyles.set(property, new Set(values));
    }
  }

  return {
    marks, blocks, blockStyles, blockSelector: [...blocks.keys()].join(),
    isDroppedTag, markAttributes: validatedMarkAttributes,
  };
};

export const canonicalSpec = <T extends MarkSpec | BlockSpec>(specs: ReadonlyMap<string, T>, tag: string) => {
  const spec = specs.get(tag);
  return spec?.tag === tag ? spec : undefined;
};

export const isBlock = (node: Node, schema: Schema): node is HTMLElement =>
  node instanceof HTMLElement && schema.blocks.has(node.localName);

export const endsBlock = (node: Node, schema: Schema): boolean =>
  !node.nextSibling && (!node.parentNode || isBlock(node.parentNode, schema) || endsBlock(node.parentNode, schema));
