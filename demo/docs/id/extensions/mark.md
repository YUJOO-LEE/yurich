# Membuat format sebaris {#mark}

Gunakan `mark()` untuk memformat sebagian baris. Pilih **Yurich** dan klik **{{copy:highlight}}**. Kata yang dipilih akan dibungkus dengan `<mark>`.

{{example:custom-mark}}

## Hasil {#result}

Dalam HTML dari `editor.getHTML()`, hanya **Yurich** yang dibungkus dengan `<mark>`.

```html
{{copy:highlightResult}}
```

Berikut simpul teks untuk **Yurich** dalam pohon dokumen yang dihasilkan `editor.getJSON()`. Array `marks` berisi `highlight`, nama format yang didaftarkan dengan `mark()`.

```json
{
  "type": "text",
  "text": "Yurich",
  "marks": [{ "type": "highlight" }]
}
```

Tulis nama tag dengan huruf kecil. `mark()` menerima tag masukan yang setara melalui `aliases`.

[Memeriksa ekstensi](/yurich/extensions/verify/)
