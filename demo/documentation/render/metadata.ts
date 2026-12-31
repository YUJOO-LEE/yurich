import { posix } from 'node:path';
import { localeIds, locales } from '../../i18n/locales.ts';
import { escapeHtml } from './markup.ts';
import type { DocumentationSite, Page } from '../routes.ts';

export type Breadcrumb = { name: string; pathname: string };

export function renderMetadata(site: DocumentationSite, page: Page, titleText: string, pageTitle: string, description: string, breadcrumbs: Breadcrumb[]) {
  const { canonicalUrl, localePath } = site;
  const { locale, route, pathname, guide, extensionGuide, apiTopic } = page;
  const canonical = canonicalUrl(pathname);
  const alternates = localeIds.map(id =>
    '<link rel="alternate" hreflang="' + locales[id].lang + '" href="' + canonicalUrl(localePath(id, route)) + '" />');
  const openGraph = {
    'og:site_name': 'Yurich',
    'og:type': guide || extensionGuide || apiTopic ? 'article' : 'website',
    'og:title': pageTitle,
    'og:description': description,
    'og:url': canonical,
  };
  const metadata = [
    '<link rel="canonical" href="' + canonical + '" />',
    '<link rel="alternate" type="text/markdown" href="' + posix.relative(pathname, localePath(locale, page.markdown)) + '" />',
    '<link rel="describedby" type="text/plain" href="' + posix.relative(pathname, localePath(locale, 'llms.txt')) + '" />',
    ...alternates,
    '<link rel="alternate" hreflang="x-default" href="' + canonicalUrl(localePath('en', route)) + '" />',
    ...Object.entries(openGraph).map(([property, content]) =>
      '<meta property="' + property + '" content="' + escapeHtml(content) + '" />'),
  ];
  if (breadcrumbs.length) {
    const breadcrumbList = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [...breadcrumbs, { name: titleText, pathname }].map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: canonicalUrl(item.pathname),
      })),
    };
    metadata.push('<script type="application/ld+json">'
      + JSON.stringify(breadcrumbList).replaceAll('<', '\\u003c') + '</script>');
  }
  return metadata.join('\n    ');
}
