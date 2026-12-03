import type { MarkSpec } from './types';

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

export const isTagName = (tag: string): boolean => /^[a-z][a-z0-9-]*$/.test(tag);

export const canEmitTag = (tag: string): boolean =>
  isTagName(tag) && !isDroppedTag(tag) && tag !== 'form' && !tag.includes('-');

export const isAllowedURL = (name: string, value: string): boolean => {
  if (!/^(https?:\/\/|mailto:)/i.test(value)) return false;
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:' || (name === 'href' && protocol === 'mailto:');
  } catch {
    return false;
  }
};

export const isAllowedAttributeName = (name: string): boolean =>
  /^[a-z][a-z0-9_.:-]*$/.test(name) && !name.startsWith('on') && !BLOCKED_ATTRIBUTES.has(name);

export const validatedMarkAttributes = (el: Element, spec: MarkSpec): Array<[string, string]> => {
  const attrs: Array<[string, string]> = [];
  for (const [key, rule] of Object.entries(spec.attrs ?? {})) {
    const name = key.toLowerCase();
    if (!isAllowedAttributeName(name)) continue;
    const value = rule(el.getAttribute(name), el);
    if (value !== null && (!URL_ATTRIBUTES.has(name) || isAllowedURL(name, value))) {
      attrs.push([name, value]);
    }
  }
  return attrs;
};
