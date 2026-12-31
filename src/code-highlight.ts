import hljs from 'highlight.js/lib/core';
import typescript from 'highlight.js/lib/languages/typescript';
import python from 'highlight.js/lib/languages/python';
import json from 'highlight.js/lib/languages/json';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import type { BlockSpec, Extension } from './core/types';

const engine = hljs.newInstance();
for (const [name, grammar] of Object.entries({ typescript, python, json, xml, css })) {
  engine.registerLanguage(name, grammar);
}
engine.registerAliases(['js', 'jsx', 'javascript'], { languageName: 'typescript' });

const colors = {
  keyword: '#7135a0', name: '#2454a3', type: '#14666b', attr: '#93461e',
  number: '#a13158', string: '#176647', comment: '#596578',
};
type Color = keyof typeof colors;
const scopeColors = new Map<string, Color>([
  ['title', 'name'], ['built_in', 'type'], ['attribute', 'attr'], ['property', 'attr'],
  ['literal', 'number'], ['symbol', 'number'], ['regexp', 'string'], ['tag', 'name'],
]);

for (const color of Object.keys(colors) as Color[]) scopeColors.set(color, color);

const languageName = (value: unknown) => typeof value === 'string' && /^[a-z][\w+#.-]*$/i.test(value)
  ? value.toLowerCase() : undefined;

const aliases = new Map([['js', 'javascript'], ['ts', 'typescript'], ['py', 'python']]);
const languageId = (name: string) => aliases.get(name) ?? name;
const defaultLanguage = 'javascript';

// Convert highlighted tokens to offsets without putting generated markup into the editor.
function tokens(value: string, language: string, visit: (start: number, end: number, color: Color) => void) {
  const html = engine.highlight(value, { language, ignoreIllegals: true }).value;
  const stack: (Color | undefined)[] = [];
  const parts = /<span class="(?:hljs-)?([^" ]+)[^"]*">|<\/span>|[^<]+/g;
  let offset = 0;
  for (let match = parts.exec(html); match; match = parts.exec(html)) {
    const [part, scope] = match;
    if (scope) {
      stack.push(scopeColors.get(scope) ?? stack[stack.length - 1]);
    } else if (part === '</span>') stack.pop();
    else {
      const end = offset + (part.includes('&') ? part.replace(/&(?:amp|lt|gt|quot|#x27);/g, ' ') : part).length;
      const color = stack[stack.length - 1];
      if (color) visit(offset, end, color);
      offset = end;
    }
  }
}

type Paint = { group: Highlight; range: StaticRange };

function paint(block: HTMLElement, palette: Map<Color, Highlight>, paints: Paint[]) {
  const language = block.dataset.language ?? defaultLanguage;
  if (!engine.getLanguage(language)) return 0;
  const walker = block.ownerDocument.createTreeWalker(block, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  const runs: [Text, number][] = [];
  let text = '';
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node instanceof Text) {
      runs.push([node, text.length]);
      text += node.data;
    } else if (node.nodeName === 'BR') text += '\n';
  }

  let count = 0;
  function addRange(group: Highlight, node: Text, startOffset: number, endOffset: number) {
    const old = paints[count++];
    // Static ranges can survive an edit in the same text node when the token hasn't moved.
    if (old?.group === group && old.range.startContainer === node &&
        old.range.startOffset === startOffset && old.range.endOffset === endOffset) return;
    if (old) old.group.delete(old.range);
    const range = new StaticRange({ startContainer: node, startOffset, endContainer: node, endOffset });
    group.add(range);
    paints[count - 1] = { group, range };
  }

  let index = 0;
  tokens(text, language, (start, end, color) => {
    while (index < runs.length) {
      const [node, offset] = runs[index];
      if (offset >= end) break;
      if (offset + node.length > start) {
        addRange(palette.get(color)!, node, Math.max(0, start - offset), Math.min(node.length, end - offset));
      }
      if (offset + node.length >= end) break;
      index++;
    }
  });
  return count;
}

let sequence = 0;

function highlight(root: HTMLElement, typing: { composing?: boolean }) {
  const id = 'yurich-' + ++sequence + '-';
  const palette = new Map<Color, Highlight>();
  const style = root.ownerDocument.createElement('style');
  style.textContent = Object.entries(colors).map(([name, color]) => {
    const group = new Highlight();
    palette.set(name as Color, group);
    CSS.highlights.set(id + name, group);
    return '::highlight(' + id + name + '){color:var(--yurich-' + name + ',' + color + ')}';
  }).join('');
  root.ownerDocument.head.append(style);

  const painted = new Map<HTMLElement, Paint[]>();
  const dirty = new Set<HTMLElement>();
  let frame = 0;
  const invalidate = (node: Node) => {
    if (!(node instanceof Element)) return;
    if (node instanceof HTMLPreElement) dirty.add(node);
    else if (node.firstElementChild) node.querySelectorAll('pre').forEach(block => dirty.add(block));
  };
  function update() {
    frame = 0;
    if (typing.composing) return;
    for (const block of dirty) {
      const paints = painted.get(block) ?? [];
      const count = root.contains(block) ? paint(block, palette, paints) : 0;
      while (paints.length > count) {
        const { group, range } = paints.pop()!;
        group.delete(range);
      }
      if (count) painted.set(block, paints);
      else painted.delete(block);
    }
    dirty.clear();
  }
  const schedule = () => {
    if (!frame && dirty.size && !typing.composing) frame = requestAnimationFrame(update);
  };
  const observer = new MutationObserver(records => {
    for (const record of records) {
      const node = record.target;
      const block = (node instanceof Element ? node : node.parentElement)?.closest('pre');
      if (block) dirty.add(block);
      else {
        record.addedNodes.forEach(invalidate);
        record.removedNodes.forEach(invalidate);
      }
    }
    schedule();
  });
  observer.observe(root, { subtree: true, childList: true, characterData: true, attributeFilter: ['data-language'] });
  invalidate(root);
  return {
    schedule,
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      for (const key of palette.keys()) CSS.highlights.delete(id + key);
      style.remove();
    },
  };
}

function classLanguage(element: Element) {
  return languageName(/(?:^|\s)language-([^\s]+)/i.exec(element.className)?.[1]);
}

const pre: BlockSpec = {
  tag: 'pre', type: 'codeBlock',
  read(source, target) {
    const code = source.firstElementChild;
    const language = languageName(source.getAttribute('data-language')) ??
      (code?.localName === 'code' ? classLanguage(code) : undefined) ?? classLanguage(source);
    if (!language) return;
    if (target instanceof HTMLElement) target.dataset.language = language;
    else target.attrs = { ...target.attrs, language };
  },
};

const mounted = new WeakSet<HTMLElement>();

export const CodeHighlight: Extension = {
  name: 'codeHighlight',
  blocks: [pre],
  commands: {
    toggleCodeBlock: editor => editor.toggleBlock('pre'),
    setCodeLanguage(editor, value) {
      const language = languageName(value);
      if (!language) return;
      editor.setBlock('pre');
      for (const block of editor.selectedBlocks()) {
        if (block.localName === 'pre' && block.dataset.language !== language) block.dataset.language = language;
      }
    },
  },
  isActive(editor, command, value) {
    if (command !== 'setCodeLanguage') return editor.isBlockActive('pre');
    const language = languageName(value);
    if (!language) return false;
    const id = languageId(language);
    const blocks = editor.selectedBlocks();
    return !!blocks.length && blocks.every(block =>
      block.localName === 'pre' && languageId(block.dataset.language ?? defaultLanguage) === id);
  },
  bind(editor, publish, typing, schema) {
    const root = editor.el!;
    if (mounted.has(root)) return;
    mounted.add(root);
    const supported = typeof Highlight !== 'undefined' && typeof StaticRange !== 'undefined' && CSS.highlights;
    let decorations: ReturnType<typeof highlight> | undefined;
    const unsubscribe = editor.subscribe(sync);
    function sync() {
      const enabled = schema.blocks.get('pre')?.read === pre.read;
      if (enabled && root.isConnected) {
        if (supported) {
          decorations ??= highlight(root, typing);
          decorations.schedule();
        }
        return;
      }
      decorations?.dispose();
      decorations = undefined;
      if (enabled || typing.composing) return;
      unsubscribe();
      root.removeEventListener('compositionend', sync);
      mounted.delete(root);
      const blocks = root.querySelectorAll('pre[data-language]');
      for (const block of blocks) block.removeAttribute('data-language');
      if (blocks.length) publish(true);
    }
    root.addEventListener('compositionend', sync);
    sync();
  },
};
