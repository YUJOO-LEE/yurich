# Konten {#content}

Sisipkan isi pada kursor atau ganti seleksi. Mode hanya baca dan komposisi aktif memblokir penyuntingan.

{{member:insert-text}}

Menyisipkan teks biasa dengan mempertahankan baris baru. Tag HTML tetap berupa teks.

{{example:insert-text}}

{{member:insert-html}}

Menyaring HTML sesuai aturan penempelan. Aktifkan `Bold` untuk contoh ini.

{{example:insert-html}}

{{member:replace-selection}}

Hanya mengganti teks terpilih. String kosong menghapus seleksi. Kursor saja tidak mengubah isi.

| Parameter | Tipe | Keterangan |
| --- | --- | --- |
| `text` | `string` | Teks biasa pengganti seleksi. |

{{example:replace-selection}}

{{member:get-text}}

Membaca teks biasa dengan baris baru antarblok dan pada `<br>`.

{{example:get-text}}

{{member:get-character-count}}

`getCharacterCount()` dan `maxLength` memakai hitungan yang sama. `👍🏽`, `👨‍👩‍👧‍👦`, dan baris baru masing-masing dihitung satu karakter.

{{example:get-character-count}}

{{member:get-word-count}}

Menghitung segmen kata dari `Intl.Segmenter` yang berisi huruf atau angka.

{{example:get-word-count}}

{{member:is-empty}}

Bernilai `true` jika tidak ada teks, gambar, tabel, atau tugas. Baris kosong tidak dihitung, tetapi spasi dihitung.

{{example:is-empty}}

{{member:clear-content}}

Mengosongkan dokumen. Urungkan satu kali untuk memulihkan isi.

{{example:clear-content}}

{{member:change}}

Menjalankan perubahan DOM, menormalkan dokumen, dan mencatatnya dalam riwayat.

{{example:change}}

[getHTML](/yurich/api/editor-instance/#get-html) · [setHTML](/yurich/api/editor-instance/#set-html) · [getJSON](/yurich/api/editor-instance/#get-json)
