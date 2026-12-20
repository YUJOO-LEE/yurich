import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';

declare global {
  interface Window {
    unmountHarness: () => void;
  }
}

async function main() {
  const markdown = new URLSearchParams(location.search).has('markdown')
    ? (await import('../../src/markdown')).Markdown
    : undefined;

  const root = createRoot(document.getElementById('root')!);
  window.unmountHarness = () => root.unmount();
  root.render(
    <StrictMode>
      <App markdown={markdown} />
    </StrictMode>,
  );
}

void main();
