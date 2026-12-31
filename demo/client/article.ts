import { initializeCopy } from './copy';
import { initializeWorkspaces } from './workspace-tabs';

export function initializeArticle(content: HTMLElement, source: Document) {
  initializeCopy(content, source.body.dataset, source.documentElement.lang);
  return initializeWorkspaces(content);
}

export async function mountArticle(content: HTMLElement, signal: AbortSignal) {
  const demo = content.querySelector<HTMLElement>('#root');
  const live = demo ? await import('../live/main') : null;
  signal.throwIfAborted();
  const disposeDemo = demo && live ? live.mountLiveDemo(demo) : undefined;
  try {
    const previews = content.querySelector('[data-example]') ? await import('../examples/preview/mount') : null;
    const disposeExamples = await previews?.mountExamples(content, signal);
    return () => {
      disposeDemo?.();
      disposeExamples?.();
    };
  } catch (error) {
    disposeDemo?.();
    throw error;
  }
}
