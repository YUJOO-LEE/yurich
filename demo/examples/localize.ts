import { editorCopy } from '../i18n/editor/controls.ts';
import { exampleCopy } from '../i18n/editor/samples.ts';
import type { Locale } from '../i18n/locales';
import { measureCharacters } from '../../src/core/document/count.ts';
import { articleLabels, articleSamples, draftLabels } from '../i18n/editor/form-labels.ts';

function exampleValues(locale: Locale) {
  const copy = { ...editorCopy[locale], ...exampleCopy[locale] };
  const { before, selection, after } = articleSamples[locale];
  const codeLine = "editor.execute('toggleBold');";
  const ime = { ja: ['ja', '入力'], 'zh-cn': ['zh-CN', '你好'] };
  const [imeLanguage, imeSample] = locale === 'ja' || locale === 'zh-cn' ? ime[locale] : ['ko', '한글'];
  return {
    ...copy,
    initialText: copy.prefix + copy.selectedText + copy.suffix,
    replacedText: copy.prefix + copy.replacement + copy.suffix,
    articleInitial: `<p>${before}${selection}${after}</p>`,
    articleResult: `<p>${before}<strong>${selection}</strong>${after}</p>`,
    draftLabels: JSON.stringify(draftLabels[locale], null, 2),
    articleLabels: JSON.stringify(articleLabels[locale], null, 2),
    taskSample: `<ul><li data-checked="false">${copy.buy}</li><li data-checked="false">${copy.wash}</li></ul>`,
    tableSample: `<table><tbody><tr><td>${copy.apple}</td><td>${copy.grapes}</td></tr><tr><td>2</td><td>3</td></tr></tbody></table>`,
    syntaxSample: `<p>const fruit: string = "${copy.apple}";</p>`,
    resizeImage: '48 px',
    headingTwo: copy.heading + ' 2',
    codeLine,
    imeLanguage,
    imeSample,
    stateLength: String(measureCharacters(copy.stateSample)),
    orderedSample: `${copy.orderedFirst}</p><p>${copy.orderedSecond}`,
    unorderedSample: `${copy.unorderedFirst}</p><p>${copy.unorderedSecond}`,
    alignmentResult: `<p style="text-align: center">${copy.alignmentSample}</p>`,
    boldResult: `<p>${copy.boldSample.replace('Yurich', '<strong>Yurich</strong>')}</p>`,
    inlineCodeResult: `<p>${copy.inlineCodeSample.replace('fetch()', '<code>fetch()</code>')}</p>`,
    linkResult: `<a href="https://example.com">${copy.demoLink}</a>`,
    imageResult: copy.imageSample.replace('Yurich', `<img src="/yurich/favicon.png" alt="${copy.imageAlt}" width="32">Yurich`),
    headingResult: `<h2>${copy.headingSample}</h2>`,
    quoteResult: `<blockquote>${copy.quoteSample}</blockquote>`,
    codeBlockResult: `<pre>${codeLine}</pre>`,
    exportResult: `<p><strong>${copy.exportSample}</strong></p>`,
    highlightResult: `<p>${copy.boldSample.replace('Yurich', '<mark>Yurich</mark>')}</p>`,
    calloutResult: `<aside>${copy.calloutSample}</aside>`,
    citationResult: `<p>${copy.citationSample.replace(copy.citationTitle, `<cite data-id="42">${copy.citationTitle}</cite>`)}</p>`,
  };
}

export function localizeExample(source: string, locale: Locale) {
  const values = exampleValues(locale);
  return source.replace(/\{\{(copy|js|html):([a-zA-Z]+)\}\}/g, (_, kind: string, key: keyof typeof values) => {
    const value = values[key];
    if (value === undefined) throw new Error(`Unknown example copy: ${key}`);
    if (kind === 'html') return JSON.stringify(`<p>${value}</p>`);
    return kind === 'js' ? JSON.stringify(value) : value;
  });
}
