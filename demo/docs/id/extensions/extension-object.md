# Mendefinisikan ekstensi {#extension-object}

Gunakan objek `Extension` saat format membutuhkan atribut, beberapa perintah, atau status aktif tersendiri. Contoh ini menyimpan pengenal numerik pada elemen `<cite>`.

Pilih **{{copy:citationTitle}}** lalu klik **{{copy:citation}}**. Hasil HTML menampilkan `<cite data-id="42">{{copy:citationTitle}}</cite>`. Klik lagi untuk menghapus format tanpa menghapus judul.

{{example:citation}}

Argumen ketiga [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) mengatur status tombol. Memilih teks akan mengaktifkan tombol. Jika kursor berada di judul yang sudah diformat, tombol terlihat ditekan dan dapat menghapus format tersebut.

[Memeriksa ekstensi](/yurich/extensions/verify/)
