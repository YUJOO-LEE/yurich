import { StrictMode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import type { Locale } from '../i18n/locales';

export function mountLiveDemo(container: HTMLElement) {
  const root = createRoot(container);
  flushSync(() => root.render(
    <StrictMode>
      <App locale={container.dataset.locale as Locale} />
    </StrictMode>,
  ));
  return () => root.unmount();
}
