import type { MarkSpec } from '../types';

const DROPPED_TAGS = new Set([
  'applet', 'audio', 'base', 'embed', 'fencedframe', 'frame', 'frameset', 'iframe', 'link',
  'math', 'meta', 'noembed', 'noframes', 'noscript', 'object', 'plaintext', 'portal',
  'script', 'style', 'svg', 'template', 'textarea', 'title', 'video', 'xmp',
]);

const URL_ATTRIBUTES = new Set([
  'action', 'background', 'cite', 'classid', 'codebase', 'data', 'dynsrc', 'formaction',
  'href', 'icon', 'itemid', 'longdesc', 'lowsrc', 'manifest', 'poster', 'profile', 'src',
  'usemap', 'xlink:href',
]);

// These attributes embed HTML, enable custom elements, or have a multi-URL grammar.
const BLOCKED_ATTRIBUTES = new Set([
  'archive', 'attributionsrc', 'imagesrcset', 'is', 'ping', 'srcdoc', 'srcset',
]);

export const isDroppedTag = (tag: string): boolean => DROPPED_TAGS.has(tag);

export const isAllowedTag = (tag: string): boolean =>
  /^[a-z][a-z0-9-]*$/.test(tag) && tag !== 'form' && !isDroppedTag(tag);

export const isAllowedURL = (name: string, value: string): boolean => {
  if (!/^https?:\/\//i.test(value) && (name !== 'href' || !/^mailto:/i.test(value))) return false;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
};

export const isAllowedAttributeName = (name: string): boolean =>
  /^(?!on)[a-z][a-z0-9_.:-]*$/.test(name) && !BLOCKED_ATTRIBUTES.has(name);

export const validatedMarkAttributes = (el: Element, spec: MarkSpec): Array<[string, string]> => {
  const attrs: Array<[string, string]> = [];
  if (!spec.attrs) return attrs;
  for (const [key, rule] of Object.entries(spec.attrs)) {
    const name = key.toLowerCase();
    if (!isAllowedAttributeName(name)) continue;
    const value = rule(el.getAttribute(name), el);
    if (value !== null && (!URL_ATTRIBUTES.has(name) || isAllowedURL(name, value))) {
      attrs.push([name, value]);
    }
  }
  return attrs;
};

type BlockStyles = ReadonlyMap<string, ReadonlySet<string>>;

export const readBlockStyles = (el: Element, allowed: BlockStyles): Array<[string, string]> => {
  const kept: Array<[string, string]> = [];
  const style = allowed.size && el.getAttribute('style');
  if (!style) return kept;
  for (const declaration of style.toLowerCase().split(';')) {
    const colon = declaration.indexOf(':');
    if (colon < 0) continue;
    const property = declaration.slice(0, colon).trim();
    const value = declaration.slice(colon + 1).trim();
    if (allowed.get(property)?.has(value)) kept.push([property, value]);
  }
  return kept;
};
