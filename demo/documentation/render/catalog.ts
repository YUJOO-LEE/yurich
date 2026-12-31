import {
  AlignCenter, ArrowRight, Bold, Braces, Check, Clipboard, LayoutGrid, Code, Heading, History, Image, Italic, Keyboard, Link, List,
  ListOrdered, Quote, SquareCode, Strikethrough, Underline, Workflow,
} from 'lucide-static';
import type { Token } from 'marked';
import { featureDescriptions } from '../../i18n/site/feature-catalog.ts';
import type { FeatureGuide } from '../../examples/feature-guides.ts';
import type { Locale } from '../../i18n/locales.ts';
import type { DocumentationContent } from '../content.ts';
import { escapeHtml, icon, plainText, renderMarkdown, type subheadings } from './markup.ts';
import { apiTopicIds, extensionGuideIds, topicLocation } from '../routes.ts';

export const featureIcons = {
  bold: Bold, italic: Italic, underline: Underline, strikethrough: Strikethrough, code: Code, link: Link, image: Image,
  'task-list': Check, table: LayoutGrid, 'code-highlight': SquareCode,
  heading: Heading, 'ordered-list': ListOrdered, 'unordered-list': List, blockquote: Quote,
  'code-block': SquareCode, 'text-align': AlignCenter, history: History, clipboard: Clipboard,
  ime: Keyboard, suggestion: Keyboard, 'html-and-json': Braces, 'react-state': Workflow,
} satisfies Record<FeatureGuide, string>;

type CatalogEntry = { url: string; label: string; summary: string; glyph: string; anchor?: string };

function renderCatalogList(entries: CatalogEntry[], className = '') {
  const items = entries.map(({ anchor, url, label, summary, glyph }) => {
    const ids = anchor ? { item: anchor, label: anchor + '-label', summary: anchor + '-summary' } : undefined;
    return '<li' + (ids ? ' id="' + ids.item + '"' : '') + '><a class="catalog-link" href="' + url + '"'
      + (ids ? ' aria-labelledby="' + ids.label + '" aria-describedby="' + ids.summary + '"' : '')
      + '><span class="catalog-icon">' + icon(glyph) + '</span><span>'
      + '<strong' + (ids ? ' id="' + ids.label + '"' : '') + '>' + escapeHtml(label) + '</strong>'
      + '<span class="catalog-summary"' + (ids ? ' id="' + ids.summary + '"' : '') + '>' + escapeHtml(summary)
      + '</span></span><span class="catalog-arrow">' + icon(ArrowRight) + '</span></a></li>';
  });
  return '<ul class="catalog-links' + (className ? ' ' + className : '') + '">' + items.join('') + '</ul>';
}

export function renderDirectory(entries: (Omit<CatalogEntry, 'summary'> & { intro: string })[], className: string) {
  return renderCatalogList(entries.map(entry => ({ ...entry, summary: plainText(entry.intro) })), className);
}

const featureGroups = {
  'inline-formatting': ['bold', 'italic', 'underline', 'strikethrough', 'code', 'link', 'image'],
  'blocks-and-lists': ['heading', 'ordered-list', 'unordered-list', 'task-list', 'table', 'blockquote', 'code-block', 'code-highlight'],
  'text-alignment': ['text-align'],
  'editing-and-history': ['history', 'clipboard', 'ime', 'suggestion'],
  'html-and-json': ['html-and-json'],
  'react-integration': ['react-state'],
} satisfies Record<string, FeatureGuide[]>;

export function readCatalog(
  content: DocumentationContent,
  locale: Locale,
  localeRoot: string,
  featureSections: ReturnType<typeof subheadings>,
  guideCopy: ReturnType<DocumentationContent['readGuideCopy']>,
) {
  const groups = Object.entries(featureGroups).map(([id, ids]) => {
    const groupHeading = featureSections.find(item => item.id === id);
    if (!groupHeading) throw new Error('Missing feature section ' + locale + '/' + id);
    const entries = ids.map(id => {
      const details = guideCopy.get(id);
      if (!details) throw new Error('Missing guide ' + locale + '/' + id);
      return { id, label: details.label, url: localeRoot + topicLocation('features', id).route };
    });
    return { ...groupHeading, entries };
  });
  return {
    groups,
    extensionLinks: extensionGuideIds.map(id => content.readExtensionGuide(locale, id)),
    apiLinks: apiTopicIds.map(id => content.readApiTopic(locale, id)),
  };
}

export type DocumentationCatalog = ReturnType<typeof readCatalog>;

export function renderFeatureDirectory(locale: Locale, groups: DocumentationCatalog['groups'], title: string, paragraph: Token | undefined) {
  return '<header class="article-heading"><h1 id="features">' + escapeHtml(title) + '</h1>'
    + (paragraph ? renderMarkdown([paragraph]) : '') + '</header><div class="feature-directory">'
    + groups.map(({ id, label, entries }) =>
      '<section class="catalog-group" aria-labelledby="' + id + '"><h2 id="' + id + '">'
      + escapeHtml(label) + '</h2>' + renderCatalogList(entries.map(entry => ({
        ...entry, glyph: featureIcons[entry.id], summary: featureDescriptions[locale][entry.id],
      }))) + '</section>').join('') + '</div>';
}
