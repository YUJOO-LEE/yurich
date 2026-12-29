# Editor {#editor-instance}

Gunakan instans dari `useEditor()` untuk mengganti mode penyuntingan, membaca atau mengganti dokumen.

{{member:is-editable}}

Bernilai `true` jika penyuntingan aktif. Gunakan [useEditorState](/yurich/api/use-editor/#use-editor-state) untuk memperbarui tombol.

{{example:is-editable}}

{{member:set-editable}}

Berikan `false` untuk memblokir pengetikan, penempelan, perintah, urungkan, dan ulangi. Teks tetap bisa dipilih dan disalin. Dokumen bisa dimuat dan riwayat tetap tersimpan.

Jika Anda juga memberikan `readOnly` ke `useEditor`, mode yang ditetapkan dengan `setEditable()` tetap berlaku saat komponen dirender ulang hingga nilai `readOnly` berubah.

{{example:set-editable}}

{{member:el}}

Elemen DOM bidang editor, atau `null` sebelum pertama kali dipasang.

{{example:el}}

{{member:extensions}}

Daftar ekstensi terdaftar. Baca `name` untuk mengenali setiap ekstensi.

{{example:extensions}}

{{member:get-html}}

Mengembalikan HTML dokumen. Secara bawaan, skema menyaring tag dan atribut.

{{example:get-html}}

{{member:set-html}}

Mengganti seluruh dokumen. Sebelum pemasangan pertama, panggilan ini menentukan isi awal.

| Parameter | Tipe | Keterangan |
| --- | --- | --- |
| `html` | `string` | HTML dokumen baru. |
| `options.history?` | `boolean` | Nilai bawaan `true` mencatat satu langkah yang bisa diurungkan. Berikan `false` untuk menghapus riwayat. |

{{example:set-html}}

{{member:get-json}}

Mengembalikan pohon dokumen. Blok teratas ada di `doc.content`. Jangan ubah objek hasil.

{{example:get-json}}

[DocumentJSON, NodeJSON, MarkJSON](/yurich/api/serializers/#document-json)

{{member:get-markdown}}

Daftarkan `Markdown` dari `yurich/markdown` di `useEditor` untuk mengekspor Markdown.

{{example:get-markdown}}

{{member:set-markdown}}

Mengganti dokumen saat `Markdown` aktif. Daftarkan juga `Bold` agar contoh tetap tebal.

| Parameter | Tipe | Keterangan |
| --- | --- | --- |
| `source` | `string` | Markdown untuk dokumen baru. |
| `options.history?` | `boolean` | Nilai bawaan `true` mencatat satu langkah yang bisa diurungkan. Berikan `false` untuk menghapus riwayat. |

{{example:set-markdown}}

[Kirim atau pulihkan HTML](/yurich/#save-and-restore-html) · [Pengeditan dan riwayat](/yurich/features/history/)

{{member:set-options}}

Memperbarui opsi yang diberikan. Gunakan `setHTML()` untuk mengganti dokumen. Tentukan `initialValue` dan `historyLimit` saat membuat editor.

{{example:set-options}}

[EditorOptions](/yurich/api/use-editor/#use-editor-hook)

{{member:mount}}

Di React, `EditorContent` dan `useEditor` menangani panggilan ini. Panggil langsung hanya untuk wadah khusus. Memasang elemen editor di `host`.

{{member:unmount}}

Melepas bidang dan menyimpan isi serta riwayat untuk pemasangan kembali.

{{member:destroy}}

Membatalkan notifikasi tertunda dan membebaskan sumber daya unggahan. `useEditor` memanggilnya saat pembersihan.
