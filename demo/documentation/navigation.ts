import { ChevronDown, Code, Play, Save } from 'lucide-static';
import { localeIds, locales, type Locale } from '../locales.ts';
import { sidebarLabels } from '../sidebar-labels.ts';
import { featureIcons, type DocumentationCatalog } from './catalog.ts';
import { escapeHtml, icon, type subheadings } from './markup.ts';
import { sectionIds, sections, type DocumentationSite, type Page, type Section } from './routes.ts';

const homeIcons: Record<string, string> = { 'quick-start': Code, 'live-demo': Play, 'save-and-restore-html': Save };

type NavItem = {
  label: string;
  href?: string;
  glyph?: string;
  disclosure?: string;
  fallbackHref?: string;
  children?: NavItem[];
};
type ResolvedNavItem = Omit<NavItem, 'children'> & {
  current: 'page' | 'location' | false;
  children: ResolvedNavItem[];
};

function resolveNavItem(item: NavItem, href: string): ResolvedNavItem {
  const children = item.children?.map(child => resolveNavItem(child, href)) ?? [];
  const current = item.href === href ? 'page' : children.some(child => child.current) && 'location';
  return { ...item, current, children };
}

function navLink(href: string, label: string, current: ResolvedNavItem['current'], glyph?: string) {
  return '<a href="' + escapeHtml(href) + '"' + (current ? ' aria-current="' + current + '"' : '') + '>'
    + (glyph ? icon(glyph) : '') + '<span>' + escapeHtml(label) + '</span></a>';
}

function renderSidebarItem(item: ResolvedNavItem, surface: 'desktop' | 'mobile'): string {
  const { href, label, glyph, disclosure, fallbackHref, children, current } = item;
  const link = href ? navLink(href, label, current, glyph) : '';
  const content = children.map(child => renderSidebarItem(child, surface)).join('');
  if (!disclosure) return link + content;

  const panelId = surface + '-nav-' + disclosure;
  const expanded = Boolean(current);
  const title = escapeHtml(label);
  const fallback = fallbackHref ? '<noscript>' + navLink(fallbackHref, label, false) + '</noscript>' : '';
  const toggle = '<button type="button" class="docs-nav-toggle" data-nav-toggle="' + disclosure
    + '" aria-expanded="' + expanded + '" aria-controls="' + panelId + '"'
    + (expanded ? ' data-nav-active' : '') + (href ? ' aria-label="' + title + '"' : '') + '>'
    + icon(ChevronDown) + (href ? '' : '<span>' + title + '</span>') + '</button>';
  const row = href ? '<div class="docs-nav-section-heading">' + link + toggle + '</div>' : fallback + toggle;
  return row + '<div class="docs-nav-children" id="' + panelId + '"' + (expanded ? '' : ' hidden') + '>'
    + content + '</div>';
}

export function renderDocumentationNavigation(
  site: DocumentationSite,
  page: Page,
  quickStartUrl: string,
  homeLinks: ReturnType<typeof subheadings>,
  { groups, extensionLinks, apiLinks }: DocumentationCatalog,
) {
  const { locale, pathname } = page;
  const copy = locales[locale];
  const { localePath, publicUrl } = site;
  const localeRoot = publicUrl(localePath(locale, ''));
  const navLabels = sidebarLabels[locale] ?? {};
  const navChildren: Partial<Record<Section, NavItem[]>> = {
    home: homeLinks.map(({ id, label }) => ({ href: localeRoot + '#' + id, label: navLabels[id] ?? label, glyph: homeIcons[id] })),
    features: groups.map(({ id, label, entries }) => {
      const [first] = entries;
      if (entries.length === 1) return { href: first.url, label: navLabels[first.id] ?? first.label, glyph: featureIcons[first.id] };
      return {
        label: navLabels[id] ?? label,
        disclosure: id,
        fallbackHref: localeRoot + sections.features.route + '#' + id,
        children: entries.map(entry => ({ href: entry.url, label: navLabels[entry.id] ?? entry.label })),
      };
    }),
    extensions: extensionLinks.map(({ id, url, label }) => ({ href: url, label: navLabels[id] ?? label })),
    api: apiLinks.map(({ id, url, label }) => ({ href: url, label: navLabels[id] ?? label })),
  };
  const currentUrl = publicUrl(pathname);
  const sectionNavigation = sectionIds.map(id => {
    const href = id === 'home' ? quickStartUrl : localeRoot + sections[id].route;
    return {
      ...resolveNavItem({
        href,
        label: copy[id],
        glyph: sections[id].icon,
        disclosure: id === 'home' || id === 'overview' ? undefined : id,
        children: navChildren[id],
      }, currentUrl),
      href,
    };
  });
  const primaryNavigation = sectionNavigation.map(({ href, label, current }) => navLink(href, label, current)).join('');
  const renderNavigation = (surface: 'desktop' | 'mobile') => sectionNavigation.map(item =>
    '<div class="docs-nav-group">' + renderSidebarItem(item, surface) + '</div>').join('\n');
  return { primaryNavigation, renderNavigation };
}

export function renderLanguageLinks(site: DocumentationSite, { locale, route }: Page) {
  const pageUrl = (id: Locale) => site.publicUrl(site.localePath(id, route));
  return localeIds.map(id => {
    const language = locales[id];
    const current = id === locale ? ' aria-current="page"' : '';
    return '<li><a lang="' + language.lang + '" hreflang="' + language.lang + '" href="' + pageUrl(id) + '"'
      + current + '>' + language.name + '</a></li>';
  }).join('\n');
}
