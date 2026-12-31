import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { transformWithOxc, type Plugin } from 'vite';
import { localizeExample } from './localize.ts';
import { documentExamples, exampleIds, readExamples } from './catalog.ts';
import { featureGuides } from './feature-guides.ts';
import { localeIds } from '../i18n/locales.ts';

const registry = 'virtual:yurich-examples';
const modulePrefix = 'virtual:yurich-example/';
const localizedExamples = new Map(localeIds.flatMap(locale =>
  exampleIds.map(example => [locale + '/' + example, { locale, example }] as const),
));
const exampleDocuments = new Map<string, string>(Object.entries(documentExamples).flatMap(([path, ids]) =>
  ids.map(id => [id, path] as const),
));

export function createExampleModules(root: string): Plugin {
  return {
    name: 'yurich-examples',
    resolveId(id) {
      if (id === registry || id.startsWith(modulePrefix) && localizedExamples.has(id.slice(modulePrefix.length))) return '\0' + id;
    },
    load(id) {
      if (id === '\0' + registry) {
        return 'export default {\n' + [...localizedExamples.keys()].map(example =>
          JSON.stringify(example) + ': () => import(' + JSON.stringify(modulePrefix + example) + ')',
        ).join(',\n') + '\n};';
      }
      if (!id.startsWith('\0' + modulePrefix)) return;

      const entry = localizedExamples.get(id.slice(modulePrefix.length + 1));
      if (!entry) return;
      const { locale, example } = entry;
      let source: string;
      if (example in featureGuides) {
        source = featureGuides[example as keyof typeof featureGuides];
      } else {
        const markdown = exampleDocuments.get(example);
        if (!markdown) throw new Error('Missing preview source: ' + example);
        const file = join(root, 'docs', 'en', markdown);
        this.addWatchFile(file);
        const snippet = readExamples(readFileSync(file, 'utf8')).get(example);
        if (!snippet) throw new Error('Missing preview example: ' + example);
        source = snippet.code;
      }

      const component = /export function (\w+)/.exec(source)?.[1];
      if (!component) throw new Error('Missing preview component: ' + example);
      let previewSource = source.replaceAll(/from (['"])yurich\1/g, "from '/examples/preview/editor.ts'");
      if (example === 'ime') {
        previewSource = "import { ExampleHTML } from '/examples/preview/ExamplePreview.tsx';\n" + previewSource.replace(
          /<pre aria-label="([^"]+)">(.*?)<\/pre>/s,
          '<ExampleHTML label="$1">$2</ExampleHTML>',
        );
      }
      if (example === 'persistence') {
        previewSource = "import { ExampleReadout } from '/examples/preview/ExamplePreview.tsx';\n" + previewSource.replace(
          /<SavedHTML\b[^>]+\/>/,
          output => '<ExampleReadout>' + output + '</ExampleReadout>',
        );
      }
      return transformWithOxc(localizeExample(previewSource, locale) + '\nexport default ' + component + ';\n', example + '.tsx', {
        jsx: { runtime: 'automatic' },
      });
    },
  };
}
