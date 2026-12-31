import { createRoot } from 'react-dom/client';
import examples from 'virtual:yurich-examples';
import { ExamplePreview } from './ExamplePreview';

const examplesWithHTML = new Set(['clipboard', 'custom-mark', 'custom-block', 'citation']);

async function loadPreview(mount: HTMLElement) {
  const { example = '', exampleLocale, outputLabel = 'Output' } = mount.dataset;
  const load = examples[exampleLocale + '/' + example];
  const frame = mount.closest('.example-frame');
  const result = frame?.querySelector<HTMLElement>('[data-example-result]') ?? null;
  const readout = frame?.querySelector<HTMLElement>('[data-example-readout]');
  const toolbar = frame?.querySelector<HTMLElement>('[data-example-toolbar]');
  if (!load || !readout || !toolbar) throw new Error(`Missing preview for ${example}`);

  const { default: Example } = await load();
  return { Example, result, readout, toolbar, outputLabel, showHTML: examplesWithHTML.has(example) };
}

export async function mountExamples(article: HTMLElement, signal: AbortSignal) {
  signal.throwIfAborted();
  const mounts = article.querySelectorAll<HTMLElement>('[data-example]');
  const unmounts: Array<() => void> = [];
  let disposed = false;
  const dispose = () => {
    disposed = true;
    for (const unmount of unmounts.splice(0)) unmount();
  };

  signal.addEventListener('abort', dispose, { once: true });
  try {
    await Promise.all(Array.from(mounts, async mount => {
      const preview = await loadPreview(mount);
      if (disposed) return;

      if (mount.dataset.example === 'suggestion') {
        const observer = new MutationObserver(() => {
          mount.querySelector('[role="listbox"]')?.scrollIntoView({ block: 'nearest' });
        });
        observer.observe(mount, { childList: true });
        unmounts.push(() => observer.disconnect());
      }

      const root = createRoot(mount);
      await new Promise<void>(onReady => {
        unmounts.push(() => {
          root.unmount();
          onReady();
        });
        root.render(<ExamplePreview {...preview} onReady={onReady} />);
      });
    }));
    signal.throwIfAborted();
    return dispose;
  } catch (error) {
    dispose();
    throw error;
  } finally {
    signal.removeEventListener('abort', dispose);
  }
}
