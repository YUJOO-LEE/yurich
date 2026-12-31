import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Bold, BookOpen, Braces, Check, Code, History, Image, Info, Keyboard, LayoutGrid, PanelTop, Pencil, Puzzle, SquareCode, Workflow } from 'lucide-static';
import { guideIds, type FeatureGuide } from '../examples/feature-guides.ts';
import { localeIds, type Locale } from '../i18n/locales.ts';

export const sections = {
  overview: { route: 'overview/', markdown: 'overview.md', icon: Info },
  home: { route: '', markdown: 'quick-start.md', icon: BookOpen },
  features: { route: 'features/', markdown: 'features.md', icon: LayoutGrid },
  extensions: { route: 'extensions/', markdown: 'extensions.md', icon: Puzzle },
  api: { route: 'api/', markdown: 'api.md', icon: Code },
};
export type Section = keyof typeof sections;
export const extensionGuides = {
  mark: { anchor: 'create-a-mark-or-block', glyph: Pencil },
  block: { anchor: 'create-a-block', glyph: PanelTop },
  'extension-object': { anchor: 'define-an-extension', glyph: Puzzle },
  reference: { anchor: 'extension-reference', glyph: Braces },
  verify: { anchor: 'verify-an-extension', glyph: Check },
};
export type ExtensionGuide = keyof typeof extensionGuides;
export const extensionGuideIds = Object.keys(extensionGuides) as ExtensionGuide[];
export const apiTopics = {
  'editor-instance': { glyph: SquareCode, intro: 'isEditable, setEditable, getHTML, setHTML, getJSON, getMarkdown, setMarkdown, setOptions, mount, unmount, destroy' },
  selection: { glyph: Keyboard, intro: 'getSelection, restoreSelection, getSelectedText, getSelectionRect, focus' },
  content: { glyph: Pencil, intro: 'insertText, insertHTML, replaceSelection, getText, getCharacterCount, getWordCount, isEmpty, clearContent, change' },
  'commands-and-state': { glyph: Bold, intro: 'execute, clearFormatting, isActive, toggleMark, setBlock, toggleList, setBlockStyle' },
  history: { glyph: History, intro: 'undo, redo, canUndo, canRedo' },
  events: { glyph: Workflow, intro: 'onChange, onChangeJSON, subscribe, revision' },
  'use-editor': { glyph: Code, intro: 'useEditor, useEditorContext, useEditorState, useToolbarButton, useIsActive, useCanUndo, useCanRedo' },
  'react-components': { glyph: PanelTop, intro: 'EditorProvider, EditorContent' },
  extensions: { glyph: Puzzle, intro: 'Extension, mark, block, Bold, Link, Heading, TextAlign' },
  image: { glyph: Image, intro: 'Image.configure, pickImage, insertImage, uploadImage, updateImage, removeImage, Image.uploadPending' },
  suggestion: { glyph: Keyboard, intro: 'Mention.configure, insertMention, SlashCommands, Suggestion, SuggestionList, useSuggestion' },
  'task-list': { glyph: Check, intro: 'TaskList, toggleTaskList, toggleTaskChecked' },
  table: { glyph: LayoutGrid, intro: 'Table, insertTable, addRowAfter, addColumnAfter, mergeCells, splitCell' },
  'code-highlight': { glyph: SquareCode, intro: 'CodeHighlight, toggleCodeBlock, setCodeLanguage' },
  serializers: { glyph: Braces, intro: 'toHTML, toJSON, DocumentJSON, NodeJSON, MarkJSON' },
};
export type ApiTopic = keyof typeof apiTopics;
export const apiTopicIds = Object.keys(apiTopics) as ApiTopic[];
type DocumentRoute = {
  section: Section;
  route: string;
  markdown: string;
  guide?: FeatureGuide;
  extensionGuide?: ExtensionGuide;
  apiTopic?: ApiTopic;
};
export type Page = DocumentRoute & { locale: Locale; pathname: string; filename: string; template: string };
export const sectionIds = Object.keys(sections) as Section[];

export function topicLocation(section: 'features' | 'extensions' | 'api', id: string) {
  const path = sections[section].route + id;
  return { route: path + '/', markdown: path + '.md' };
}

const documents: DocumentRoute[] = [
  ...sectionIds.map(section => {
    const { route, markdown } = sections[section];
    return { section, route, markdown };
  }),
  ...guideIds.map(guide => ({
    guide,
    section: 'features' as const,
    ...topicLocation('features', guide),
  })),
  ...extensionGuideIds.map(extensionGuide => ({
    extensionGuide,
    section: 'extensions' as const,
    ...topicLocation('extensions', extensionGuide),
  })),
  ...apiTopicIds.map(apiTopic => ({
    apiTopic,
    section: 'api' as const,
    ...topicLocation('api', apiTopic),
  })),
];

export function createDocumentationSite(root: string, base: string) {
  const read = (file: string) => readFileSync(join(root, file), 'utf8');
  const manifest: { name: string; version: string; homepage: string; repository: { url: string } }
    = JSON.parse(read('../package.json'));
  const homepage = new URL(manifest.homepage);
  const npmUrl = 'https://www.npmjs.com/package/' + manifest.name;
  const sourceUrl = manifest.repository.url.replace(/^git\+|\.git$/g, '');
  const prefix = (locale: Locale) => locale === 'en' ? '' : locale + '/';
  const localePath = (locale: Locale, route: string) => '/' + prefix(locale) + route;
  const publicUrl = (pathname: string) => base + pathname.slice(1);
  const canonicalUrl = (pathname: string) => new URL(pathname.slice(1), homepage).href;
  const pages = localeIds.flatMap(locale => documents.map(document => {
    const pathname = localePath(locale, document.route);
    const template = document.section === 'home' ? 'index.html' : 'features/index.html';
    return { ...document, locale, pathname, template, filename: join(root, pathname, 'index.html') };
  }));
  return { base, read, manifest, homepage, npmUrl, sourceUrl, localePath, publicUrl, canonicalUrl, pages };
}

export type DocumentationSite = ReturnType<typeof createDocumentationSite>;
