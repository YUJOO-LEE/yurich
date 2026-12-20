# Seleksi {#selection}

Simpan seleksi sebelum membuka dialog lalu lanjutkan penyuntingan di posisi yang sama.

{{member:get-selection}}

Menyimpan kursor atau rentang seleksi. Berikan objek asli ke `restoreSelection()`.

| Nilai kembali | Keterangan |
| --- | --- |
| `EditorSelection` | Seleksi saat ini. Untuk kursor saja, `collapsed` bernilai `true`. |
| `null` | Seleksi di luar editor atau komposisi masih berjalan. |

{{example:get-selection}}

{{member:restore-selection}}

Memulihkan fokus dan arah seleksi. Hasilnya `true` jika berhasil, `false` jika dokumen berubah atau komposisi masih berlangsung.

| Parameter | Tipe | Keterangan |
| --- | --- | --- |
| `saved` | `EditorSelection \| null` | Objek asli dari `getSelection()` editor ini. `null` melewati pemulihan. |

{{example:restore-selection}}

{{member:get-selected-text}}

Membaca teks pilihan dengan baris baru antarparagraf. Tanpa pilihan, hasilnya string kosong.

{{example:get-selected-text}}

{{member:get-selection-rect}}

Mengembalikan posisi dan ukuran relatif terhadap area pandang, atau `null` tanpa rentang. Ukuran kursor bisa nol.

{{example:get-selection-rect}}

{{member:focus}}

Memindahkan fokus ke editor yang sudah dipasang.

{{example:focus}}

[replaceSelection](/yurich/api/content/#replace-selection)
