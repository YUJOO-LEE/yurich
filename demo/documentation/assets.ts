import { featureDescriptions } from '../feature-catalog.ts';
import { guideIds } from '../feature-guides.ts';
import { localeIds, locales, type Locale } from '../locales.ts';
import { searchTitles } from '../search-titles.ts';
import type { DocumentationContent } from './content.ts';
import { escapeHtml, interpolate } from './markup.ts';
import { apiTopicIds, extensionGuideIds, sectionIds, sections, topicLocation, type DocumentationSite, type Page } from './routes.ts';

export function createDocumentationAssets(site: DocumentationSite, content: DocumentationContent) {
  const { base, canonicalUrl, homepage, localePath, manifest, npmUrl, pages, read, sourceUrl } = site;
  const { documentSource, documentTitle, readApiTopic, readExtensionGuide, readGuideCopy } = content;

  const assets = new Map<string, { contentType: string; render: () => string }>();
  for (const page of pages) {
    assets.set(localePath(page.locale, page.markdown), {
      contentType: 'text/markdown',
      render: () => markdownSource(page),
    });
  }
  for (const locale of localeIds) {
    assets.set(localePath(locale, 'llms.txt'), {
      contentType: 'text/plain',
      render: () => llmsSource(locale),
    });
  }
  assets.set('/ai.md', {
    contentType: 'text/markdown',
    render: () => read('../AI.md'),
  });
  assets.set('/sitemap.xml', {
    contentType: 'application/xml',
    render: () => [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...pages.map(({ pathname }) => '  <url><loc>' + escapeHtml(canonicalUrl(pathname)) + '</loc></url>'),
      '</urlset>',
      '',
    ].join('\n'),
  });

  function llmsSource(locale: Locale) {
    const copy = locales[locale];
    const docsUrl = canonicalUrl(localePath(locale, ''));
    const packageDetails = 'Package version: `' + manifest.version + '`\n\nOfficial documentation: [Yurich](' + docsUrl + ')';
    const guideCopy = readGuideCopy(locale);
    const guideLinks = guideIds.map(id => {
      const label = guideCopy.get(id)?.label;
      if (!label) throw new Error('Missing guide ' + locale + '/' + id);
      return '- [' + label + '](' + docsUrl + topicLocation('features', id).markdown + '): ' + featureDescriptions[locale][id];
    });
    const sectionLinks = sectionIds.map(section =>
      '- [' + searchTitles[locale][section] + '](' + docsUrl + sections[section].markdown + ')');
    const overview = locale === 'en'
      ? interpolate(read('docs/en/llms.txt'), { docsUrl, packageDetails, sourceUrl, npmUrl }).trimEnd()
      : [
        '# Yurich',
        '> ' + copy.intro,
        packageDetails,
        '## ' + copy.contents,
        sectionLinks.join('\n'),
        '## Project resources',
        '- [Source](' + sourceUrl + ')\n- [npm package](' + npmUrl + ')',
      ].join('\n\n');
    const translationLinks = localeIds.filter(id => id !== locale).map(id =>
      '- [' + locales[id].name + '](' + canonicalUrl(localePath(id, 'llms.txt')) + ')');
    const extensionLinks = extensionGuideIds.map(id => readExtensionGuide(locale, id))
      .map(({ label, markdown }) => '- [' + label + '](' + docsUrl + markdown + ')');
    const apiLinks = apiTopicIds.map(id => readApiTopic(locale, id))
      .map(({ label, markdown, intro }) => '- [' + label + '](' + docsUrl + markdown + '): ' + intro);
    return [
      overview,
      '- [AI integration guide (English)](' + canonicalUrl('/ai.md') + ')',
      '## ' + copy.features,
      guideLinks.join('\n'),
      '## ' + copy.extensions,
      extensionLinks.join('\n'),
      '## ' + copy.api,
      apiLinks.join('\n'),
      '## Translations',
      translationLinks.join('\n'),
    ].join('\n\n') + '\n';
  }

  function markdownSource(page: Page) {
    const { locale, section, guide, pathname } = page;
    const document = documentSource(locale, page.markdown, guide).trimEnd()
      .replaceAll('](' + base, '](' + homepage.href);
    const source = 'Source: [' + documentTitle(page) + ' · Yurich](' + canonicalUrl(pathname)
      + ')\n\nPackage: [`' + manifest.name + '`](' + npmUrl + ')\n\nPackage version: `' + manifest.version + '`';
    if (section === 'home') {
      return '# ' + searchTitles[locale].home + ' · Yurich\n\n' + source + '\n\n' + document + '\n';
    }
    const [title, ...body] = document.split('\n\n');
    return [title, source, ...body].join('\n\n') + '\n';
  }

  return assets;
}
