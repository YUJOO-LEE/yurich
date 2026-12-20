import { ArrowRight, ArrowUpRight, ChevronDown, Globe, Menu, Save } from 'lucide-static';
import { docsMenu } from '../feature-catalog.ts';
import { locales } from '../locales.ts';
import { renderArticle } from './article.ts';
import { readCatalog } from './catalog.ts';
import type { DocumentationContent } from './content.ts';
import { escapeHtml, heading, icon, interpolate, markdown, plainText, subheadings } from './markup.ts';
import { renderMetadata } from './metadata.ts';
import { renderDocumentationNavigation, renderLanguageLinks } from './navigation.ts';
import { sections, type DocumentationSite, type Page } from './routes.ts';

export function renderPage(site: DocumentationSite, content: DocumentationContent, template: string, page: Page) {
  const { localePath, publicUrl, read } = site;
  const { documentSource, documentTitle, readGuideCopy } = content;
  const { locale, section, guide } = page;
  const copy = locales[locale];
  const guideCopy = readGuideCopy(locale);
  const source = documentSource(locale, page.markdown, guide, guideCopy);
  const tokens = markdown.lexer(source);
  const title = tokens.find(token => token.type === 'heading' && token.depth === 1);
  const titleText = title && 'text' in title && typeof title.text === 'string' ? heading(title.text).label : copy[section];
  const paragraph = tokens.find(token => token.type === 'paragraph');
  const description = plainText(section !== 'home' && paragraph && 'text' in paragraph && typeof paragraph.text === 'string'
    ? paragraph.text
    : copy.intro);
  const pageTitle = documentTitle(page) + ' · Yurich';
  const outline = subheadings(tokens);
  const outlineLinks = outline.map(({ id, label }) => '<a href="#' + id + '">' + escapeHtml(label) + '</a>').join('\n');
  const localeRoot = publicUrl(localePath(locale, ''));
  const localizedCopy = Object.fromEntries(Object.entries(copy).map(([key, value]) => [key, escapeHtml(value)]));
  const homeSections = section === 'home' ? outline
    : subheadings(markdown.lexer(documentSource(locale, sections.home.markdown)));
  const liveDemo = { id: 'live-demo', label: copy.demo };
  const [quickStartSection, ...otherHomeSections] = homeSections;
  const quickStartUrl = localeRoot + '#' + quickStartSection.id;
  const homeLinks = [liveDemo, ...otherHomeSections];
  const featureIndex = section === 'features' && !guide;
  const featureSections = featureIndex ? outline
    : subheadings(markdown.lexer(documentSource(locale, sections.features.markdown)));

  const catalog = readCatalog(content, locale, localeRoot, featureSections, guideCopy);
  const { primaryNavigation, renderNavigation } = renderDocumentationNavigation(
    site, page, quickStartUrl, homeLinks, catalog,
  );
  const { breadcrumbs, slots: articleSlots } = renderArticle({
    site, page, tokens, quickStart: { url: quickStartUrl, label: quickStartSection.label }, catalog,
    localizedCopy, title: titleText, paragraph, outlineLinks,
  });
  const slots: Record<string, string> = {
    ...localizedCopy,
    pageTitle: escapeHtml(pageTitle),
    description: escapeHtml(description),
    ...articleSlots,
    quickStartLabel: escapeHtml(quickStartSection.label),
    sectionNavHidden: outline.length ? '' : ' hidden',
    docsMenu: escapeHtml(docsMenu[locale]),
    primaryNavigation,
    navigation: renderNavigation('desktop'),
    mobileNavigation: renderNavigation('mobile'),
    articleStyle: page.apiTopic ? ' api-topic' : guide ? ' feature-guide' : section === 'overview' ? ' overview-page' : '',
    metadata: renderMetadata(site, page, titleText, pageTitle, description, breadcrumbs),
    languageItems: renderLanguageLinks(site, page),
    localeRoot,
    brandCurrent: section === 'home' ? ' aria-current="page"' : '',
    persistenceLabel: escapeHtml(homeSections.find(item => item.id === 'save-and-restore-html')?.label ?? ''),
    rightIcon: icon(ArrowRight),
    saveIcon: icon(Save),
    globeIcon: icon(Globe),
    externalIcon: icon(ArrowUpRight),
    chevronIcon: icon(ChevronDown),
    menuIcon: icon(Menu),
    outline: outlineLinks,
  };
  const shell = template
    .replace('<!-- header -->', () => read('header.html'))
    .replace('<!-- sidebar -->', () => read('sidebar.html'))
    .replace('<!-- footer -->', () => read('footer.html'));
  return interpolate(shell, slots);
}
