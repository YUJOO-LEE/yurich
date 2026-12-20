import { ArrowRight, Braces, ChevronRight, Code, Keyboard, Package, PanelTop, Play, Puzzle, Workflow } from 'lucide-static';
import type { Token, Tokens } from 'marked';
import { landingHighlights } from '../landing-highlights.ts';
import { locales, type Locale } from '../locales.ts';
import { renderDirectory, renderFeatureDirectory, type DocumentationCatalog } from './catalog.ts';
import { exampleFrame, renderExampleWorkspaces, workspace } from './example-markup.ts';
import { escapeHtml, heading, htmlToken, icon, interpolate, markdown, renderMarkdown } from './markup.ts';
import type { Breadcrumb } from './metadata.ts';
import { sections, type DocumentationSite, type Page } from './routes.ts';

function renderHighlights(locale: Locale, localeRoot: string, overviewLink: string) {
  const { title, items } = landingHighlights[locale];
  const destinations = [
    [Package, 'overview/#highlights'],
    [PanelTop, 'api/react-components/'],
    [Puzzle, 'features/clipboard/'],
    [Keyboard, 'features/ime/'],
    [Braces, '#save-and-restore-html'],
  ] as const;
  const rows = items.map(([heading, body], index) => {
    const [glyph, path] = destinations[index];
    return '<a class="highlight-item" aria-labelledby="highlight-' + index
      + '" href="' + localeRoot + path + '">' + icon(glyph) + '<div><h3 id="highlight-' + index + '">'
      + escapeHtml(heading) + '</h3><p>' + markdown.parseInline(body, { async: false }) + '</p></div>' + icon(ArrowRight) + '</a>';
  });
  return '<section class="home-highlights" aria-labelledby="highlights">'
    + '<header><h2 id="highlights">' + escapeHtml(title) + '</h2>' + overviewLink
    + '</header><div class="highlight-list">' + rows.join('') + '</div></section>';
}

function renderOverview(tokens: Token[], actions: string) {
  const introEnd = tokens.findIndex(token => token.type === 'heading' && token.depth === 2);
  const architecture = tokens.findIndex(token => token.type === 'heading' && heading(token.text).id === 'architecture');
  const steps = tokens.find((token): token is Tokens.List => token.type === 'list' && token.ordered);
  const output = tokens.find((token): token is Tokens.Table => token.type === 'table');
  const stages = [PanelTop, Workflow, Code];
  if (!steps || !output || steps.items.length !== stages.length || output.header.length !== 2 || output.rows.length !== 1) {
    throw new Error('The overview must show three editing stages and the before and after HTML');
  }
  const stepsIndex = tokens.indexOf(steps);
  const outputIndex = tokens.indexOf(output);
  if (introEnd === -1 || architecture < introEnd || stepsIndex <= architecture || outputIndex <= stepsIndex) {
    throw new Error('The overview must show the editing stages and result after the architecture heading');
  }
  const sequence = steps.items.map((item, index) => '<li>'
    + icon(stages[index]) + '<div class="overview-stage-copy">' + renderMarkdown(item.tokens) + '</div>'
    + (index < stages.length - 1 ? '<span class="overview-arrow" aria-hidden="true">' + icon(ArrowRight) + '</span>' : '')
    + '</li>').join('');
  const comparison = output.header.map((cell, index) =>
    '<div><dt>' + markdown.parseInline(cell.text, { async: false }) + '</dt><dd>'
    + markdown.parseInline(output.rows[0][index].text, { async: false }) + '</dd></div>').join('');

  return '<header class="article-heading overview-hero">' + renderMarkdown(tokens.slice(0, introEnd)) + actions + '</header>'
    + renderMarkdown(tokens.slice(introEnd, stepsIndex))
    + '<figure class="overview-flow" aria-labelledby="architecture"><ol class="overview-stages" role="list">'
    + sequence + '</ol><dl class="overview-change">' + comparison + '</dl></figure>'
    + renderMarkdown(tokens.slice(outputIndex + 1));
}

export function renderArticle({ site, page, tokens, quickStart, catalog, localizedCopy, title, paragraph, outlineLinks }: {
  site: DocumentationSite;
  page: Page;
  tokens: Token[];
  quickStart: { url: string; label: string };
  catalog: DocumentationCatalog;
  localizedCopy: Record<string, string>;
  title: string;
  paragraph: Token | undefined;
  outlineLinks: string;
}): { breadcrumbs: Breadcrumb[]; slots: Record<string, string> } {
  const { read, localePath, publicUrl } = site;
  const { locale, section, guide, extensionGuide, apiTopic } = page;
  const { groups, extensionLinks, apiLinks } = catalog;
  const copy = locales[locale];
  const localeRoot = publicUrl(localePath(locale, ''));
  let breadcrumbs: Breadcrumb[] = [];
  let displayTokens = tokens;
  if (guide) {
    const starts = ['try-it', 'setup', 'behavior'].map(id => tokens.findIndex(token =>
      token.type === 'heading' && heading(token.text).id === id));
    const [tryIt, setup, behavior] = starts;
    const preview = '<div class="workspace-instructions">' + renderMarkdown(tokens.slice(tryIt, setup)) + '</div>'
      + exampleFrame(guide, locale);
    const code = '<div class="workspace-instructions">' + renderMarkdown(tokens.slice(setup, behavior)) + '</div>';
    const text = workspace(guide, locale, preview, code);
    const category = groups.find(group => group.entries.some(entry => entry.id === guide));
    if (!category) throw new Error('Missing category for feature guide ' + guide);
    breadcrumbs = [
      { name: copy.features, pathname: localePath(locale, 'features/') },
      { name: category.label, pathname: localePath(locale, 'features/#' + category.id) },
    ];
    const breadcrumbLinks = breadcrumbs.map(item =>
      '<a href="' + publicUrl(item.pathname) + '">' + escapeHtml(item.name) + '</a>').join(icon(ChevronRight));
    const intro = '<header class="article-heading"><div class="breadcrumbs">' + breadcrumbLinks
      + '</div>' + renderMarkdown(tokens.slice(0, tryIt)) + '</header>';
    displayTokens = [htmlToken(intro), htmlToken(text), ...tokens.slice(behavior)];
  } else {
    displayTokens = renderExampleWorkspaces(tokens, page.markdown, locale, read);
  }

  if (section === 'home') {
    const liveDemoMarkup = interpolate(read('live-demo.html'), { ...localizedCopy, locale });
    const overviewLink = '<a class="highlight-link" href="' + localeRoot + sections.overview.route + '">'
      + escapeHtml(copy.overview) + icon(ArrowRight) + '</a>';
    const install = displayTokens.findIndex(token => token.type === 'code' && token.lang === 'sh');
    const saveSection = displayTokens.findIndex(token => token.type === 'heading' && heading(token.text).id === 'save-and-restore-html');
    if (install === -1 || saveSection <= install) throw new Error('Missing quick start sections for ' + locale);

    return {
      breadcrumbs,
      slots: {
        body: renderMarkdown(displayTokens.slice(saveSection)),
        quickStartIntro: renderMarkdown(displayTokens.slice(0, install)),
        quickStartCommand: renderMarkdown([displayTokens[install]]),
        quickStart: renderMarkdown(displayTokens.slice(install + 1, saveSection)),
        liveDemoMarkup,
        homeHighlights: renderHighlights(locale, localeRoot, overviewLink),
        highlightsLabel: escapeHtml(landingHighlights[locale].title),
      },
    };
  }

  if (section === 'overview') {
    const actions = '<div class="home-actions overview-actions">'
      + '<a class="home-primary" href="' + quickStart.url + '">' + escapeHtml(quickStart.label) + icon(ArrowRight) + '</a>'
      + '<a class="home-secondary" href="' + localeRoot + '#live-demo">' + icon(Play) + escapeHtml(copy.demo) + '</a></div>';
    return { breadcrumbs, slots: { body: renderOverview(displayTokens, actions) } };
  }

  if (section === 'features' && !guide) {
    return { breadcrumbs, slots: { body: renderFeatureDirectory(locale, groups, title, paragraph) } };
  }

  if ((section === 'extensions' && !extensionGuide) || (section === 'api' && !apiTopic)) {
    const header = renderMarkdown(displayTokens.filter(token => token.type === 'heading' || token.type === 'paragraph'));
    const directory = section === 'extensions'
      ? renderDirectory(extensionLinks, 'extension-directory')
      : renderDirectory(apiLinks, 'api-directory');
    return { breadcrumbs, slots: { body: '<header class="article-heading">' + header + '</header>' + directory } };
  }

  if (extensionGuide || apiTopic) {
    const parent = { name: copy[section], pathname: localePath(locale, sections[section].route) };
    const lead = displayTokens.findIndex(token => token.type === 'paragraph') + 1;
    const outline = apiTopic ? '<nav class="api-outline" aria-label="' + escapeHtml(copy.contents) + '">'
      + outlineLinks + '</nav>' : '';
    const body = '<header class="article-heading"><div class="breadcrumbs"><a href="' + publicUrl(parent.pathname) + '">'
      + escapeHtml(parent.name) + '</a></div>' + renderMarkdown(displayTokens.slice(0, lead)) + '</header>' + outline
      + renderMarkdown(displayTokens.slice(lead));
    return { breadcrumbs: [parent], slots: { body } };
  }

  return { breadcrumbs, slots: { body: renderMarkdown(displayTokens) } };
}
