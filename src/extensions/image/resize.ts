import type { EditorInstance } from '../../core/types';
import type { ImageUpdate } from './types';

type SelectedImage = () => HTMLImageElement | undefined;

function availableWidth(root: HTMLElement, image: HTMLImageElement): number {
  let block = image.parentElement!;
  while (block !== root && ['inline', 'contents'].includes(getComputedStyle(block).display)) block = block.parentElement!;
  const parent = getComputedStyle(block);
  const style = getComputedStyle(image);
  const space = block.clientWidth - parseFloat(parent.paddingLeft) - parseFloat(parent.paddingRight);
  const margins = parseFloat(style.marginLeft) + parseFloat(style.marginRight);
  // Auto margins on a centered block fill the remaining width and shrink with the image.
  const fillsLine = style.display === 'block' && Math.abs(space - margins - image.offsetWidth) < 1;
  const decoration = image.offsetWidth - Math.round(parseFloat(style.width));
  return Math.floor(space - decoration - (fillsLine ? 0 : margins));
}

function beginDrag(
  event: PointerEvent, handle: HTMLElement, image: HTMLImageElement, root: HTMLElement,
  x: number, y: number, finish: (width?: number) => void,
) {
  const { pointerId, clientX, clientY } = event;
  const rect = image.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const style = getComputedStyle(image);
  const width = Math.round(parseFloat(style.width));
  const scaleX = rect.width / image.offsetWidth;
  const scaleY = rect.height / image.offsetHeight;
  // Don't amplify small vertical movements on very wide, short images.
  const ratio = width / Math.max(parseFloat(style.height), handle.offsetHeight);
  const available = availableWidth(root, image);
  let limit = Math.max(width, available);
  let checkMargins = style.display === 'block' && width < limit;
  handle.setPointerCapture(pointerId);

  // Scrub one paused animation at one CSS pixel per millisecond, leaving the document untouched.
  const preview = new Animation(new KeyframeEffect(image, [
    { width: '0px', height: 'auto' }, { width: limit + 'px', height: 'auto' },
  ], { duration: limit, fill: 'forwards' }));
  let last = width;
  const show = (size: number) => {
    if (last === size) return;
    last = size;
    if (size === width) return preview.cancel();
    preview.currentTime = size;
  };

  const stop = (size?: number) => {
    handle.onpointermove = handle.onpointerup = handle.onpointercancel = handle.onlostpointercapture = null;
    if (handle.hasPointerCapture(pointerId)) handle.releasePointerCapture(pointerId);
    preview.cancel();
    finish(size);
  };
  handle.onpointercancel = handle.onlostpointercapture = e => {
    if (e.pointerId === pointerId) stop();
  };
  handle.onpointermove = handle.onpointerup = e => {
    if (e.pointerId !== pointerId) return;
    const dx = x * (e.clientX - clientX) / scaleX;
    const dy = y * (e.clientY - clientY) * ratio / scaleY;
    const delta = Math.max(0, dx, dy) + Math.min(0, dx, dy);
    let size = Math.max(1, Math.min(limit, Math.round(width + delta)));
    show(size);
    // Fixed margins can also fill the line exactly. Only auto margins follow a width change.
    if (checkMargins && size !== width) {
      checkMargins = false;
      limit = Math.max(width, Math.min(limit, availableWidth(root, image)));
      size = Math.min(size, limit);
      show(size);
    }
    if (e.type !== 'pointerup') return;
    // The container can shrink mid-drag, and CSS max-width may be tighter than the editor.
    if (size === width) return stop();
    const current = availableWidth(root, image);
    const actual = Math.max(1, Math.min(current < available ? current : limit, Math.round(parseFloat(style.width))));
    stop(actual === width ? undefined : actual);
  };
  return stop;
}

// A toolbar or a line of text can move an image without resizing it.
function watchMovement(image: HTMLImageElement, rect: DOMRect, clip: DOMRect, align: () => void) {
  const viewport = image.ownerDocument.documentElement;
  const left = Math.max(clip.left, rect.left), top = Math.max(clip.top, rect.top);
  const right = Math.min(clip.right, rect.right), bottom = Math.min(clip.bottom, rect.bottom);
  const visible = Math.max(0, right - left) * Math.max(0, bottom - top);
  const margins = [top, viewport.clientWidth - right, viewport.clientHeight - bottom, left];
  const observer = new IntersectionObserver(([entry]) => {
    const box = entry.boundingClientRect;
    if (Math.abs(box.left - rect.left) > 0.5 || Math.abs(box.top - rect.top) > 0.5) align();
  }, {
    rootMargin: margins.map(v => -Math.floor(v) + 'px').join(' '),
    threshold: Math.min(1, visible / (rect.width * rect.height || 1)),
  });
  observer.observe(image);
  return observer;
}

function trackPosition(root: HTMLElement, image: HTMLImageElement, frame: HTMLElement, dragging: () => boolean) {
  const clip = frame.parentElement!;
  const origin = clip.parentElement!;
  const containers = new Map<HTMLElement, CSSStyleDeclaration>();
  for (let node = image.parentElement; node; node = node.parentElement) containers.set(node, getComputedStyle(node));
  const imageStyle = getComputedStyle(image);

  let movement: IntersectionObserver | undefined;
  const align = () => {
    const base = origin.getBoundingClientRect();
    if (!base.width || !base.height) return;
    const scaleX = base.width / origin.offsetWidth;
    const scaleY = base.height / origin.offsetHeight;
    const rect = image.getBoundingClientRect();
    let left = -Infinity, top = -Infinity, right = Infinity, bottom = Infinity;
    for (const [node, style] of containers) {
      if (node !== root && (style.overflow === 'visible' || style.display === 'contents' || style.display === 'inline')) continue;
      const box = node.getBoundingClientRect();
      const x = box.width / (node.offsetWidth || 1);
      const y = box.height / (node.offsetHeight || 1);
      const start = box.left + node.clientLeft * x;
      const upper = box.top + node.clientTop * y;
      left = Math.max(left, start);
      top = Math.max(top, upper);
      right = Math.min(right, start + node.clientWidth * x);
      bottom = Math.min(bottom, upper + node.clientHeight * y);
    }
    const bounds = new DOMRect(left, top, Math.max(0, right - left), Math.max(0, bottom - top));
    movement?.disconnect();
    if (!dragging()) movement = watchMovement(image, rect, bounds, align);
    Object.assign(clip.style, {
      visibility: rect.width && rect.height ? imageStyle.visibility : 'hidden',
      left: (left - base.left) / scaleX + 'px', top: (top - base.top) / scaleY + 'px',
      width: bounds.width / scaleX + 'px', height: bounds.height / scaleY + 'px',
    });
    Object.assign(frame.style, {
      left: (rect.left - left) / scaleX + 'px', top: (rect.top - top) / scaleY + 'px',
      width: rect.width / scaleX + 'px', height: rect.height / scaleY + 'px',
    });
  };

  const resize = new ResizeObserver(align);
  const styles = new MutationObserver(align);
  for (const node of [image, ...containers.keys()]) {
    resize.observe(node);
    styles.observe(node, { attributes: true, attributeFilter: ['style', 'class'] });
  }
  let pending = 0;
  const scroll = (event: Event) => {
    if (pending || !(event.target instanceof Node && event.target.contains(image))) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      align();
    });
  };
  window.addEventListener('scroll', scroll, true);
  window.addEventListener('resize', align);
  align();
  return {
    align,
    // A block command can reparent the same selected image.
    moved() {
      let child: HTMLElement = image;
      for (const container of containers.keys()) {
        if (child.parentElement !== container) return true;
        child = container;
      }
      return false;
    },
    disconnect() {
      cancelAnimationFrame(pending);
      movement?.disconnect();
      styles.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll', scroll, true);
      window.removeEventListener('resize', align);
    },
  };
}

function showHandles(editor: EditorInstance, image: HTMLImageElement, selected: SelectedImage, close: () => void) {
  const root = editor.el!;
  const doc = root.ownerDocument;
  // A larger reference avoids magnifying rounding errors at fractional zoom levels.
  const origin = doc.createElement('div');
  origin.setAttribute('aria-hidden', 'true');
  origin.style.cssText = 'position:absolute;left:0;top:0;width:64px;height:64px;pointer-events:none;z-index:1';
  const clip = origin.appendChild(doc.createElement('div'));
  clip.style.cssText = 'position:absolute;overflow:hidden';
  const frame = clip.appendChild(doc.createElement('div'));
  frame.style.cssText = 'position:absolute;color:var(--yurich-image-accent,#17634b);outline:1px solid';
  root.after(origin);

  let stop: (() => void) | undefined;
  const position = trackPosition(root, image, frame, () => !!stop);
  const finish = (width?: number) => {
    stop = undefined;
    if (width && selected() === image) editor.execute('updateImage', { width, height: null } satisfies ImageUpdate);
    // Another touch can arrive before ResizeObserver reports a cancelled preview.
    position.align();
  };

  for (const x of [-1, 1]) for (const y of [-1, 1]) {
    const handle = frame.appendChild(doc.createElement('span'));
    handle.dataset.yurichResize = (y < 0 ? 'n' : 's') + (x < 0 ? 'w' : 'e');
    const inset = 'max(0px,50% - 6px)';
    handle.style.cssText = `position:absolute;${x < 0 ? 'left' : 'right'}:min(0px,50% - 10px);
      ${y < 0 ? 'top' : 'bottom'}:min(0px,50% - 10px);transform:translate(${x * 50}%,${y * 50}%);
      cursor:${x === y ? 'nwse' : 'nesw'}-resize;display:grid;place-items:center;
      pointer-events:auto;touch-action:none;user-select:none;width:clamp(16px,90%,36px);height:clamp(16px,90%,36px);
      clip-path:inset(${y < 0 ? inset : 0} ${x > 0 ? inset : 0} ${y > 0 ? inset : 0} ${x < 0 ? inset : 0})`;
    handle.appendChild(doc.createElement('span')).style.cssText =
      'box-sizing:border-box;width:10px;height:10px;background:white;border:2px solid;border-radius:2px;pointer-events:none';
    handle.onpointerdown = event => {
      if (stop || event.button !== 0 || !event.isPrimary || selected() !== image) return;
      event.preventDefault();
      stop = beginDrag(event, handle, image, root, x, y, finish);
    };
  }

  const escape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    if (stop) event.preventDefault();
    close();
  };
  root.addEventListener('keydown', escape);
  window.addEventListener('blur', close);
  return {
    image,
    moved: position.moved,
    hide() {
      position.disconnect();
      origin.remove();
      stop?.();
      window.removeEventListener('blur', close);
      root.removeEventListener('keydown', escape);
    },
  };
}

export function bindResize(editor: EditorInstance, selected: SelectedImage) {
  const root = editor.el!;
  let active: ReturnType<typeof showHandles> | undefined;
  const close = () => {
    active?.hide();
    active = undefined;
  };
  const refresh = () => {
    const image = selected();
    if (image === active?.image && !active?.moved()) return;
    close();
    if (image && root.ownerDocument.activeElement === root) {
      active = showHandles(editor, image, selected, close);
    }
  };
  const unsubscribe = editor.subscribe(refresh);
  root.addEventListener('focus', refresh);
  root.addEventListener('blur', close);
  root.addEventListener('compositionstart', close);
  refresh();
  return {
    close, refresh,
    unbind() {
      close();
      unsubscribe();
      root.removeEventListener('focus', refresh);
      root.removeEventListener('blur', close);
      root.removeEventListener('compositionstart', close);
    },
  };
}
