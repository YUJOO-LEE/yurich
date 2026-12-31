import { articleLabels, articleSamples, draftLabels } from '../i18n/editor/form-labels.ts';
import { localizeExample } from '../examples/localize.ts';
import { readExamples } from '../examples/catalog.ts';
import { featureDescriptions } from '../i18n/site/feature-catalog.ts';
import { featureGuides, type FeatureGuide } from '../examples/feature-guides.ts';
import { locales, type Locale } from '../i18n/locales.ts';
import { searchTitles } from '../i18n/site/search-titles.ts';
import { heading, interpolate } from './render/markup.ts';
import { apiTopicIds, apiTopics, extensionGuideIds, extensionGuides, sections, topicLocation, type ApiTopic, type DocumentationSite, type ExtensionGuide, type Page } from './routes.ts';

export function createDocumentationContent(site: DocumentationSite) {
  const { read, base, localePath, publicUrl } = site;

  function localizeLinks(source: string, locale: Locale) {
    const localized = '](' + publicUrl(localePath(locale, ''));
    return source.replaceAll('](' + base, (prefix, offset) => source.startsWith(localized, offset) ? prefix : localized);
  }

  function readGuideCopy(locale: Locale) {
    const entries = localizeLinks(read('docs/' + locale + '/feature-guides.md'), locale).split(/^# /m).slice(1);
    return new Map(entries.map(entry => {
      const [titleLine, ...paragraphs] = entry.trim().split('\n\n');
      const { id, label } = heading(titleLine);
      if (paragraphs.length !== 3) throw new Error('Expected introduction, steps, and notes for ' + locale + '/' + id);
      const [intro, steps, notes] = paragraphs;
      return [id, { label, intro, steps, notes }];
    }));
  }

  function readExtensionGuide(locale: Locale, id: ExtensionGuide) {
    const { markdown, route } = topicLocation('extensions', id);
    const [title, intro] = read('docs/' + locale + '/' + markdown).trim().split('\n\n', 2);
    const { label } = heading(title.slice(2));
    return {
      id, label, intro: localizeExample(intro, locale), markdown,
      url: publicUrl(localePath(locale, route)), ...extensionGuides[id],
    };
  }

  function readApiTopic(locale: Locale, id: ApiTopic) {
    const { markdown, route } = topicLocation('api', id);
    const [title] = read('docs/' + locale + '/' + markdown).split('\n', 1);
    const { label, id: anchor } = heading(title.slice(2));
    return { id, anchor, label, markdown, url: publicUrl(localePath(locale, route)), ...apiTopics[id] };
  }

  function documentTitle(page: Page) {
    const { locale, section, guide, extensionGuide, apiTopic } = page;
    const title = searchTitles[locale][guide ?? section];
    const topic = extensionGuide ? readExtensionGuide(locale, extensionGuide) : apiTopic && readApiTopic(locale, apiTopic);
    return topic ? topic.label + ' | ' + title : title;
  }

  function documentSource(locale: Locale, filename: string, guide?: FeatureGuide, guideCopy?: ReturnType<typeof readGuideCopy>) {
    if (guide) {
      const copy = (guideCopy ?? readGuideCopy(locale)).get(guide);
      if (!copy) throw new Error('Missing guide ' + locale + '/' + guide);
      const { setup, tryIt, behavior } = locales[locale];
      const fence = '\x60'.repeat(3);
      const root = publicUrl(localePath(locale, ''));
      const links = ['[' + locales[locale].features + '](' + root + 'features/)'];
      if (Object.hasOwn(apiTopics, guide)) {
        links.push('[' + locales[locale].api + '](' + root + topicLocation('api', guide).route + ')');
      }
      return localizeExample([
        '# ' + copy.label + ' {#' + guide + '}',
        featureDescriptions[locale][guide],
        '## ' + tryIt + ' {#try-it}',
        copy.steps,
        '## ' + setup + ' {#setup}',
        copy.intro,
        fence + 'tsx\n' + featureGuides[guide] + '\n' + fence,
        '## ' + behavior + ' {#behavior}',
        copy.notes,
        links.join(' · '),
      ].join('\n\n') + '\n', locale);
    }

    let source = read('docs/' + locale + '/' + filename);
    if (filename === sections.home.markdown) {
      source = interpolate(source, {
        articleExampleUrl: site.sourceUrl + '/tree/master/examples/article-form',
        articleBold: articleLabels[locale].bold,
        articleSubmit: articleLabels[locale].submit,
        articleSelection: articleSamples[locale].selection,
        articleOutput: locales[locale].output,
        draftSave: draftLabels[locale].save,
        draftRestore: draftLabels[locale].restore,
        draftRemove: draftLabels[locale].remove,
        draftSavedHTML: draftLabels[locale].savedHTML,
      });
    }
    if (filename === sections.extensions.markdown || filename === sections.api.markdown) {
      const pages = filename === sections.extensions.markdown ? extensionGuideIds.map(id => readExtensionGuide(locale, id))
        : apiTopicIds.map(id => readApiTopic(locale, id));
      return localizeLinks(source.trimEnd(), locale) + '\n\n' + pages.map(({ label, url }) => '- [' + label + '](' + url + ')').join('\n') + '\n';
    }
    if (locale === 'en') return localizeExample(source.replace(/^<!-- example:[a-z-]+ -->\n/gm, ''), locale);

    const original = read('docs/en/' + filename);
    if (filename.startsWith('api/')) {
      // Share each heading and its overloads across locales.
      const members = new Map([...original.matchAll(/^## .+ \{#([a-z0-9-]+)\}\n(?:\n`.+`$)+/gm)]
        .map(([member, id]) => [id, member]));
      source = source.replace(/\{\{member:([a-z0-9-]+)\}\}/g, (_, id: string) => {
        const member = members.get(id);
        if (!member) throw new Error('Missing API member: ' + filename + '#' + id);
        return member;
      });
    }
    const examples = readExamples(original);
    source = source.replace(/\{\{example:([a-z-]+)\}\}/g, (_, name: string) => {
      const example = examples.get(name);
      if (!example) throw new Error('Missing documentation example: ' + name);
      return example.fence;
    });
    return localizeExample(localizeLinks(source, locale), locale);
  }

  return { readGuideCopy, readExtensionGuide, readApiTopic, documentTitle, documentSource };
}

export type DocumentationContent = ReturnType<typeof createDocumentationContent>;
