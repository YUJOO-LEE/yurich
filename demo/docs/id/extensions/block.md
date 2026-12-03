# Membuat blok kustom {#block}

Gunakan `block()` untuk memformat satu paragraf penuh. Letakkan kursor di paragraf dan klik **{{copy:callout}}**. Paragraf berubah menjadi blok `<aside>`.

{{example:custom-block}}

## Hasil {#result}

Dalam HTML dari `editor.getHTML()`, seluruh paragraf menjadi blok `<aside>`.

```html
{{copy:calloutResult}}
```

Berikut blok pertama dalam dokumen yang dihasilkan `editor.getJSON()`. Nilai `type`-nya adalah `callout`, nama yang didaftarkan dengan `block()`.

```json
{
  "type": "callout",
  "content": [
    { "type": "text", "text": {{js:calloutSample}} }
  ]
}
```

[Memeriksa ekstensi](/yurich/extensions/verify/)
