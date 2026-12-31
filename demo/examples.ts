import { guideIds } from './feature-guides.ts';
import type { Locale } from './locales.ts';

export const documentExamples = {
  'quick-start.md': ['quick-start', 'article', 'persistence'],
  'extensions/mark.md': ['custom-mark'],
  'extensions/block.md': ['custom-block'],
  'extensions/extension-object.md': ['citation'],
} as const;

export const exampleIds = [...guideIds, ...Object.values(documentExamples).flat()];
export type ExampleId = (typeof exampleIds)[number];

export const exampleLabels = {
  en: ['Live example', 'Example result', 'Output'],
  ko: ['실행 예제', '적용 결과', '출력'],
  hi: ['लाइव उदाहरण', 'उदाहरण का परिणाम', 'आउटपुट'],
  'zh-cn': ['交互示例', '示例结果', '输出'],
  'pt-br': ['Exemplo interativo', 'Resultado do exemplo', 'Saída'],
  ja: ['実行例', '適用結果', '出力'],
  id: ['Contoh interaktif', 'Hasil contoh', 'Keluaran'],
  de: ['Interaktives Beispiel', 'Beispielergebnis', 'Ausgabe'],
  ru: ['Интерактивный пример', 'Результат примера', 'Вывод'],
  fr: ['Exemple interactif', 'Résultat de l’exemple', 'Sortie'],
} satisfies Record<Locale, readonly [string, string, string]>;

export const workspaceLabels = {
  en: ['Preview', 'Code'],
  ko: ['미리보기', '코드'],
  hi: ['पूर्वावलोकन', 'कोड'],
  'zh-cn': ['预览', '代码'],
  'pt-br': ['Prévia', 'Código'],
  ja: ['プレビュー', 'コード'],
  id: ['Pratinjau', 'Kode'],
  de: ['Vorschau', 'Code'],
  ru: ['Предпросмотр', 'Код'],
  fr: ['Aperçu', 'Code'],
} satisfies Record<Locale, readonly [string, string]>;

export const exampleFallbacks = {
  bold: '{{copy:boldResult}}',
  italic: '<p><em>{{copy:italicSample}}</em></p>',
  underline: '<p><u>{{copy:underlineSample}}</u></p>',
  strikethrough: '<p><s>{{copy:strikeSample}}</s></p>',
  code: '{{copy:inlineCodeResult}}',
  link: '<p>{{copy:linkResult}}</p>',
  image: '<p>{{copy:imageResult}}</p>',
  heading: '{{copy:headingResult}}<p>{{copy:paragraphSample}}</p>',
  'ordered-list': '<ol><li>{{copy:orderedFirst}}</li><li>{{copy:orderedSecond}}</li></ol>',
  'unordered-list': '<ul><li>{{copy:unorderedFirst}}</li><li>{{copy:unorderedSecond}}</li></ul>',
  'task-list': '{{copy:taskSample}}',
  table: '{{copy:tableSample}}',
  'code-highlight': '{{copy:syntaxSample}}',
  blockquote: '{{copy:quoteResult}}',
  'code-block': '{{copy:codeBlockResult}}',
  'text-align': '{{copy:alignmentResult}}',
  history: '<p>{{copy:historySample}}</p>',
  clipboard: '<p><strong>{{copy:bold}}</strong> · {{copy:italic}} · <a href="https://example.com/">{{copy:link}}</a></p>',
  ime: '<p lang="{{copy:imeLanguage}}">{{copy:imeSample}}</p><pre>&lt;p&gt;{{copy:imeSample}}&lt;/p&gt;</pre>',
  suggestion: '<p>@{{copy:person}}</p>',
  'html-and-json': '{{copy:exportResult}}',
  'react-state': '<p>{{copy:stateSample}}</p><p class="example-note">{{copy:length}} {{copy:stateLength}}</p>',
  'quick-start': '<p>{{copy:intro}}</p>',
  article: '{{copy:articleResult}}',
  'custom-mark': '{{copy:highlightResult}}',
  'custom-block': '{{copy:calloutResult}}',
  citation: '{{copy:citationResult}}',
} satisfies Record<Exclude<ExampleId, 'persistence'>, string>;

export function readExamples(markdown: string) {
  return new Map([...markdown.matchAll(/<!-- example:([a-z-]+) -->\n(\x60{3}tsx?\n([\s\S]+?)\n\x60{3})/g)]
    .map(([, id, fence, code]) => [id, { fence, code }]));
}
