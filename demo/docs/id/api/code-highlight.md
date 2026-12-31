# Pewarnaan sintaks {#code-highlight}

`yurich/code-highlight` (v0.7+) · [Panduan](/yurich/features/code-highlight/)

`import { CodeHighlight } from 'yurich/code-highlight';`

{{member:code-language}}

Atur bahasa untuk semua blok yang dipilih. Paragraf menjadi blok kode. `isActive` mengenali alias seperti `ts` dan `typescript`.

{{example:syntax}}

| Tindakan | Hasil |
| --- | --- |
| `toggleCodeBlock` | `<p>` ↔ `<pre>` |
| `setCodeLanguage` | JavaScript, TypeScript, JSON, HTML, XML, CSS, Python |

Bahasa default adalah JavaScript. Bahasa yang tidak dikenal tidak diberi warna.

| Format | Hasil |
| --- | --- |
| HTML | `<pre data-language="ts">` · Warna hanya muncul di editor. HTML menyimpan bahasa tanpa tag warna. |
| JSON | `getJSON().content[0].attrs.language` → `'ts'` (`codeBlock`) |
| CSS | Tanpa dukungan CSS Custom Highlight, kode tetap dapat diedit tanpa warna. |
