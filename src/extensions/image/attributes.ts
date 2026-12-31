import type { AttributeRule } from '../../core/types';

export const dimension = (value: string | null) => value && /^[1-9]\d*$/.test(value) && Number.isSafeInteger(+value) ? value : null;

export const marker = 'data-yurich-file';
// History needs to distinguish a deliberate reset from an untouched preview.
export const emptyAlt = 'data-yurich-empty-alt';
export const autoSize = 'data-yurich-auto-size';

export function update(image: HTMLImageElement, value: object): void {
  if ('alt' in value && typeof value.alt === 'string') {
    image.alt = value.alt;
    if (!value.alt && image.hasAttribute(marker)) image.setAttribute(emptyAlt, '');
  }
  for (const key of ['width', 'height'] as const) {
    if (!Object.hasOwnProperty.call(value, key)) continue;
    const size: unknown = Reflect.get(value, key);
    if (size === null) {
      image.removeAttribute(key);
      if (image.hasAttribute(marker)) image.setAttribute(autoSize, '');
    } else if (typeof size === 'number' && Number.isSafeInteger(size) && size > 0) image.setAttribute(key, String(size));
  }
}

export function createImage(doc: Document, value: unknown, source: AttributeRule): HTMLImageElement | undefined {
  if (!value || typeof value !== 'object' || !('src' in value) || typeof value.src !== 'string') return;
  const node = doc.createElement('img');
  const src = source(value.src, node);
  if (!src) return;
  node.setAttribute('src', src);
  node.alt = '';
  update(node, value);
  return node;
}
