import { Check, Copy } from 'lucide-static';

type CopyLabels = { copy: string; copied: string; copyFailed: string };

function copyControl({ copy, copied, copyFailed }: CopyLabels, write: () => Promise<void>, accessibleLabel?: string) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy-button';
  const icon = document.createElement('span');
  icon.className = 'ui-icon';
  icon.setAttribute('aria-hidden', 'true');
  const label = document.createElement('span');
  function setLabel(text: string, glyph: string) {
    icon.innerHTML = glyph;
    label.textContent = text;
  }
  setLabel(copy, Copy);
  button.append(icon, label);
  if (accessibleLabel) button.setAttribute('aria-label', accessibleLabel);

  const status = document.createElement('span');
  status.className = 'visually-hidden';
  status.setAttribute('role', 'status');
  let reset: number | undefined;
  button.addEventListener('click', async () => {
    window.clearTimeout(reset);
    status.textContent = '';
    try {
      await write();
      setLabel(copied, Check);
      status.textContent = copied;
    } catch {
      status.textContent = copyFailed;
    }
    reset = window.setTimeout(() => {
      setLabel(copy, Copy);
    }, 2000);
  });
  return { button, status };
}

export function initializeCopy(article: HTMLElement, { copy = 'Copy', copied = 'Copied', copyFailed = 'Copy failed.' }: DOMStringMap, language: string) {
  const labels = { copy, copied, copyFailed };
  const pasteGuide = article.querySelector('[data-example="clipboard"]')?.closest('main');
  for (const link of pasteGuide?.querySelectorAll<HTMLAnchorElement>('a[href^="/"]') ?? []) {
    // WebKit can copy a relative href without its source URL.
    link.setAttribute('href', link.href);
  }

  for (const code of article.querySelectorAll<HTMLPreElement>('pre:not(.example-frame pre)')) {
    const snippet = code.querySelector('code');
    if (!snippet || !navigator.clipboard?.writeText) continue;

    const { button, status } = copyControl(
      labels,
      () => navigator.clipboard.writeText(snippet.textContent.trimEnd()),
      language === 'en' ? 'Copy code' : undefined,
    );
    const wrapper = document.createElement('div');
    wrapper.className = 'snippet';
    code.before(wrapper);
    wrapper.append(button, code, status);
  }

  if (navigator.clipboard?.write && typeof ClipboardItem === 'function') {
    for (const sample of article.querySelectorAll<HTMLElement>('[data-clipboard-sample]')) {
      const { button, status } = copyControl(labels, () => navigator.clipboard.write([
        new ClipboardItem({
          'text/html': new Blob([sample.innerHTML], { type: 'text/html' }),
          'text/plain': new Blob([sample.textContent], { type: 'text/plain' }),
        }),
      ]));
      sample.after(button, status);
    }
  }
}
