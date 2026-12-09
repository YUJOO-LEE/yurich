import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
async function main() {
  const markdown = new URLSearchParams(location.search).has('markdown')
    ? (await import('../../src/markdown')).Markdown
    : undefined;

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App markdown={markdown} />
    </StrictMode>,
  );
}

void main();
