# Mendefinisikan ekstensi {#extension-object}

Gunakan objek `Extension` saat format membutuhkan atribut, beberapa perintah, atau status aktif tersendiri. Contoh ini menyimpan pengenal numerik pada elemen `<cite>`.

Pilih **{{copy:citationTitle}}** lalu klik **{{copy:citation}}**. Hasil HTML menampilkan `<cite data-id="42">{{copy:citationTitle}}</cite>`. Klik lagi untuk menghapus format tanpa menghapus judul.

{{example:citation}}

Masukkan `Citation` ke daftar ekstensi. Pilih teks, jalankan `editor.execute('setCitation', '42')`, lalu periksa hasil dengan `editor.getHTML()`. Gunakan `useIsActive(editor, 'citation')` untuk menyinkronkan toolbar.

[Memeriksa ekstensi](/yurich/extensions/verify/)
