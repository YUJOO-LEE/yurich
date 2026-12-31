import type { BlockSpec, Extension } from '../../core/types';
import { defaultLanguage, highlight } from './highlight';

const languageName = (value: unknown) => typeof value === 'string' && /^[a-z][\w+#.-]*$/i.test(value)
  ? value.toLowerCase() : undefined;

const aliases = new Map([['js', 'javascript'], ['ts', 'typescript'], ['py', 'python']]);
const languageId = (name: string) => aliases.get(name) ?? name;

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
