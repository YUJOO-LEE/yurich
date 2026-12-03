import { createRoot } from 'react-dom/client';
import examples from 'virtual:yurich-examples';
import { ExamplePreview } from './ExamplePreview';

export async function mountExamples(article: HTMLElement, signal: AbortSignal) {
  const mounts = [...article.querySelectorAll<HTMLElement>('[data-example]')];
  const previews = await Promise.all(mounts.map(async mount => {
    const example = mount.dataset.example ?? '';
    const load = examples[mount.dataset.exampleLocale + '/' + example];
    const frame = mount.closest('.example-frame');
    const result = frame?.querySelector<HTMLElement>('[data-example-result]') ?? null;
    const readout = frame?.querySelector<HTMLElement>('[data-example-readout]');
    const toolbar = frame?.querySelector<HTMLElement>('[data-example-toolbar]');
    if (!load || !readout || !toolbar) throw new Error(`Missing preview for ${example}`);
    const { default: Example } = await load();
    return { mount, render: (onReady: () => void) => <ExamplePreview Example={Example} result={result} readout={readout}
      toolbar={toolbar} outputLabel={mount.dataset.outputLabel ?? 'Output'}
      showHTML={example === 'clipboard' || example === 'custom-mark' || example === 'custom-block' || example === 'mention'}
      onReady={onReady} /> };
  }));

  signal.throwIfAborted();
  const mounted = previews.map(({ mount, render }) => {
    const root = createRoot(mount);
    const ready = new Promise<void>(resolve => root.render(render(resolve)));
    return { root, ready };
  });
  await Promise.all(mounted.map(({ ready }) => ready));
  return () => mounted.forEach(({ root }) => root.unmount());
}
