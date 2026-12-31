import { Code, Eye, Pencil, Save } from 'lucide-static';
import type { Token } from 'marked';
import { localizeExample } from '../../examples/localize.ts';
import { documentExamples, exampleFallbacks, readExamples, type ExampleId } from '../../examples/catalog.ts';
import { draftLabels } from '../../i18n/editor/form-labels.ts';
import { locales, type Locale } from '../../i18n/locales.ts';
import { escapeHtml, htmlToken, icon, renderMarkdown } from './markup.ts';

export function exampleFrame(id: ExampleId, locale: Locale) {
  const { liveExample, exampleResult, output, noScript } = locales[locale];
  const draft = id === 'persistence' ? draftLabels[locale] : null;
  const input = draft?.draft ?? liveExample;
  const result = draft?.savedHTML ?? exampleResult;
  const liveDocument = id === 'persistence' ? '' : '<div class="sample-document" data-example-result><noscript>'
    + localizeExample(exampleFallbacks[id], locale) + '</noscript></div>';
  return '<div class="example-frame' + (draft ? ' persistence-example' : '')
    + '"><section class="example-pane" aria-label="' + escapeHtml(input) + '">'
    + '<div class="example-label"><span>' + icon(Pencil) + escapeHtml(input) + '</span></div>'
    + '<div class="example-toolbar" data-example-toolbar></div>'
    + '<div class="example-pane-body"><div class="example-mount" data-example="' + id + '" data-example-locale="' + locale + '" data-output-label="'
    + escapeHtml(output) + '"></div><noscript><p>' + escapeHtml(noScript)
    + '</p></noscript></div></section><section class="example-pane example-result" aria-label="' + escapeHtml(result)
    + '"><div class="example-label"><span>' + icon(draft ? Save : Eye) + escapeHtml(result) + '</span></div>'
    + '<div class="example-pane-body">' + liveDocument + '<div class="example-readout" data-example-readout></div></div></section></div>';
}

export function workspace(id: ExampleId, locale: Locale, preview: string, code: string) {
  const { previewLabel, codeLabel, liveExample } = locales[locale];
  const tabs = [
    { view: 'preview', label: previewLabel, glyph: Eye },
    { view: 'code', label: codeLabel, glyph: Code },
  ].map(({ view, label, glyph }) => '<button type="button" role="tab" id="' + id + '-tab-' + view
    + '" aria-controls="' + id + '-' + view + '">' + icon(glyph) + escapeHtml(label) + '</button>').join('');
  return '<div class="example-workspace" data-workspace><div class="workspace-tabs" role="tablist" aria-label="'
    + escapeHtml(liveExample) + '" hidden>' + tabs + '</div>'
    + '<div class="workspace-preview" id="' + id + '-preview">' + preview + '</div>'
    + '<div class="workspace-code" id="' + id + '-code">' + code + '</div></div>';
}

export function renderExampleWorkspaces(tokens: Token[], filename: string, locale: Locale, read: (filename: string) => string) {
  if (!(filename in documentExamples)) return tokens;
  const examples = readExamples(read('docs/en/' + filename));
  const ids = documentExamples[filename as keyof typeof documentExamples];
  const byCode = new Map(ids.map(id => {
    const example = examples.get(id);
    if (!example) throw new Error('Missing documentation example: ' + id);
    return [localizeExample(example.code, locale), id];
  }));

  return tokens.flatMap(token => {
    const example = token.type === 'code' ? byCode.get(token.text) : undefined;
    return example
      ? [htmlToken(workspace(example, locale, exampleFrame(example, locale), renderMarkdown([token])))]
      : [token];
  });
}
