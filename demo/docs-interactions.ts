import { initializeArticle, mountArticle } from './docs-article';
import { initializeSidebar } from './docs-sidebar';

type DocumentEntry = { key: string };
type DocumentNavigation = EventTarget & { currentEntry: DocumentEntry | null };
type DocumentNavigationEvent = Event & {
  canIntercept: boolean;
  destination: DocumentEntry & { url: string };
  downloadRequest: string | null;
  formData: FormData | null;
  hashChange: boolean;
  navigationType: string;
  signal: AbortSignal;
  intercept(options: { handler: () => Promise<void>; focusReset: 'manual'; scroll: 'manual' }): void;
  scroll(): void;
};

const documentMetadata = 'meta[name="description"], meta[property^="og:"], link[rel="alternate"], '
  + 'link[rel="canonical"], link[rel="describedby"], script[type="application/ld+json"]';
const layout = document.querySelector<HTMLElement>('[data-docs-layout]')!;
const sidebar = layout.querySelector<HTMLElement>('.docs-sidebar')!;
const docPaths = new Set<string>();
let article = layout.querySelector<HTMLElement>('main')!;
let revealFragment = initializeArticle(article, document);
let disposeArticle: (() => void) | undefined;

function rememberDocumentLinks() {
  for (const link of document.querySelectorAll<HTMLAnchorElement>('.site-header a, .docs-nav a')) {
    if (link.origin === location.origin) docPaths.add(link.pathname);
  }
}

function syncApiLanguageLinks() {
  if (!article.classList.contains('api-topic')) return;
  const hash = document.getElementById(location.hash.slice(1))?.matches('.api-topic > h2') ? location.hash : '';
  for (const link of document.querySelectorAll<HTMLAnchorElement>('.language-menu a')) {
    if (link.hash !== hash) link.hash = hash;
  }
}

function syncDocument(next: Document, nextLayout: HTMLElement) {
  const sameLanguage = document.documentElement.lang === next.documentElement.lang;
  document.documentElement.lang = next.documentElement.lang;
  document.body.className = next.body.className;
  document.title = next.title;
  for (const element of document.head.querySelectorAll(documentMetadata)) element.remove();
  document.head.append(...next.head.querySelectorAll(documentMetadata));

  for (const selector of ['.site-header', '.skip-link', '.site-footer']) {
    const current = document.querySelector<HTMLElement>(selector)!;
    const incoming = next.querySelector<HTMLElement>(selector)!;
    current.replaceChildren(...incoming.childNodes);
  }
  layout.className = nextLayout.className;
  const sidebarScroll = sidebar.scrollTop;
  const incomingSidebar = nextLayout.querySelector('.docs-sidebar')!;
  sidebar.replaceChildren(...incomingSidebar.childNodes);
  sidebar.scrollTop = sameLanguage ? sidebarScroll : 0;
  layout.querySelector('.section-nav')?.remove();
  const contents = nextLayout.querySelector('.section-nav');
  if (contents) layout.append(contents);
  rememberDocumentLinks();
  syncApiLanguageLinks();
}

const initialLoad = new AbortController();
const initialUrl = location.href;
function scrollToFragment() {
  syncApiLanguageLinks();
  revealFragment(location.hash)?.scrollIntoView();
}

window.addEventListener('hashchange', scrollToFragment);
initializeSidebar(sidebar);
document.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a');
  if (!link) return;
  if (link.closest('.section-nav, .api-outline') && link.hash === location.hash) scrollToFragment();
});
scrollToFragment();

void mountArticle(article, initialLoad.signal).then(dispose => {
  if (initialLoad.signal.aborted) {
    dispose();
    return;
  }
  disposeArticle = dispose;
  if (location.href === initialUrl && location.hash) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
}).catch(error => {
  if (!initialLoad.signal.aborted) console.error(error);
});

rememberDocumentLinks();
const navigation = (window as Window & { navigation?: DocumentNavigation }).navigation;
const scrollPositions = new Map<string, number>();
let renderedPath = location.pathname;
let renderedEntry = navigation?.currentEntry;
navigation?.addEventListener('navigatesuccess', () => {
  if (location.pathname === renderedPath) renderedEntry = navigation.currentEntry;
});
navigation?.addEventListener('navigate', event => {
  const request = event as DocumentNavigationEvent;
  if (!request.canIntercept || request.navigationType === 'reload' || request.formData || request.downloadRequest !== null) return;
  const destination = new URL(request.destination.url);
  if (destination.origin !== location.origin || !docPaths.has(destination.pathname)) return;
  if (renderedEntry) scrollPositions.set(renderedEntry.key, window.scrollY);
  if (request.hashChange && destination.pathname === renderedPath) return;
  const restoredY = request.navigationType === 'traverse' ? scrollPositions.get(request.destination.key) : undefined;

  request.intercept({ focusReset: 'manual', scroll: 'manual', async handler() {
    try {
      const response = await fetch(destination, { signal: request.signal });
      if (!response.ok || response.redirected) throw new Error('Could not load the document');
      const next = new DOMParser().parseFromString(await response.text(), 'text/html');
      const nextLayout = next.querySelector<HTMLElement>('[data-docs-layout]');
      const incoming = nextLayout?.querySelector<HTMLElement>('main');
      if (!nextLayout || !incoming) throw new Error('Invalid documentation page');

      // DOMParser parses noscript markup with scripting disabled.
      for (const fallback of incoming.querySelectorAll('noscript')) fallback.remove();
      const prepared = document.adoptNode(incoming);
      const reveal = initializeArticle(prepared, next);
      reveal(destination.hash);
      const dispose = await mountArticle(prepared, request.signal);
      if (request.signal.aborted) {
        dispose();
        return;
      }

      // Commit the ready layout and its scroll position in the same frame.
      initialLoad.abort();
      const previousArticle = article;
      const disposePrevious = disposeArticle;
      disposeArticle = dispose;
      article = prepared;
      revealFragment = reveal;
      renderedPath = destination.pathname;
      renderedEntry = navigation.currentEntry;
      previousArticle.replaceWith(article);
      syncDocument(next, nextLayout);
      const fragment = document.getElementById(destination.hash.slice(1));
      const target = fragment ?? article.querySelector('h1');
      if (target) {
        if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
      if (restoredY !== undefined) window.scrollTo(0, restoredY);
      else if (fragment) fragment.scrollIntoView();
      else request.scroll();
      disposePrevious?.();
    } catch {
      if (!request.signal.aborted) window.location.reload();
    }
  } });
});
