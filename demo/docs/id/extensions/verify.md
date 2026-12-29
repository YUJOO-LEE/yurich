# Memeriksa ekstensi {#verify}

Periksa perintah, hasil simpan dan muat HTML, JSON, dan undo sebelum menggunakan ekstensi di aplikasi.

## Langkah verifikasi {#checks}

1. Di [contoh format sebaris](/yurich/extensions/mark/), pilih **Yurich** dan klik **{{copy:highlight}}**. Pastikan HTML memuat `<mark>Yurich</mark>`.
2. Simpan melalui `getHTML()` dan muat lagi dengan daftar ekstensi yang sama. Periksa tag dan atributnya.
3. Periksa keluaran JSON dan pastikan undo mengembalikan konten sebelumnya.
