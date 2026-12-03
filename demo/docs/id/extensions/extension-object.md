# Mendefinisikan ekstensi {#extension-object}

Gunakan objek `Extension` saat format membutuhkan atribut, beberapa perintah, atau status aktif tersendiri. Contoh ini menyimpan pengenal numerik pada elemen `<cite>`.

Pilih **@Ada** lalu klik **{{copy:mention}}**. Hasil HTML menampilkan `<cite data-id="42">@Ada</cite>`.

{{example:mention}}

Masukkan `Mention` ke daftar ekstensi. Pilih teks, jalankan `editor.execute('setMention', '42')`, lalu periksa hasil dengan `editor.getHTML()`. Gunakan `useIsActive(editor, 'mention')` untuk menyinkronkan toolbar.

[Memeriksa ekstensi](/yurich/extensions/verify/)
