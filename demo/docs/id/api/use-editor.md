# Hook React {#use-editor}

Panggil hook di tingkat teratas komponen React. Impor `useToolbarButton` dari `yurich/toolbar` dan hook lainnya dari `yurich`.

{{member:use-editor-hook}}

Mengembalikan instans yang sama selama komponen terpasang.

| Opsi | Tipe | Keterangan |
| --- | --- | --- |
| `extensions` | `Extension[]` | Daftar ekstensi wajib. |
| `initialValue?` | `string` | HTML yang dibaca sekali di awal. |
| [`readOnly?`](/yurich/api/editor-instance/#set-editable) | `boolean` | Menonaktifkan penyuntingan dan mengikuti perubahan. (Bawaan `false`) |
| `inputRules?` | `boolean` | Mengaktifkan pemformatan otomatis saat mengetik. Perintah tetap tersedia dengan `inputRules: false`. (Bawaan `true`) |
| `autoLink?` | `boolean` | Dengan `Link`, tekan Spasi atau Enter setelah URL atau tempel URL untuk membuat tautan. Tempel URL pada teks yang dipilih untuk menautkannya. (`true`) |
| [`maxLength?`](/yurich/api/content/#get-character-count) | `number` | Batas karakter. Secara bawaan tidak dibatasi. Hanya bagian yang muat yang ditempel. |
| [`onChange?`](/yurich/api/events/#on-change) | `(html: string) => void` | Menerima HTML terbaru. |
| [`onChangeJSON?`](/yurich/api/events/#on-change-json) | `(json: DocumentJSON) => void` | Menerima pohon dokumen terbaru. |
| `sanitize?` | `boolean` | Menyaring HTML keluaran. (Bawaan `true`) |
| `historyLimit?` | `number` | Jumlah maksimum langkah pengurungan. (Bawaan `100`) |
| [`markdown?`](/yurich/api/editor-instance/#get-markdown) | `typeof Markdown` | Mengaktifkan impor dan ekspor Markdown. |

{{example:use-editor-hook}}

{{member:use-editor-context}}

Mengembalikan editor dari `EditorProvider` terdekat. Pemanggilan di luarnya memicu galat.

{{example:use-editor-context}}

{{member:use-editor-state}}

Merender ulang saat nilai pilihan berubah. Objek baru pada setiap panggilan menyebabkan render tambahan.

{{example:use-editor-state}}

{{member:use-is-active}}

Pantau format aktif saat perlu menampilkannya di luar tombol bilah alat.

{{example:use-is-active}}

{{member:use-toolbar-button}}

Terapkan properti yang dikembalikan ke `<button>`. Hook mengatur `type="button"` dan menonaktifkan tombol jika editor hanya bisa dibaca atau tidak terpasang. Hook mempertahankan pilihan dan memfokuskan editor sebelum menjalankan perintah.

| Perintah | Perilaku tombol |
| --- | --- |
| `toggleBold`, `setHeading` | Memperbarui `aria-pressed` sesuai format aktif, termasuk untuk tombol alih yang dibuat dengan `mark()` atau `block()`. |
| `clearFormatting` | Memerlukan pilihan. Tindakan sekali jalan seperti ini dan `pickImage` tidak memakai `aria-pressed`. |
| `removeLink` | Aktif jika kursor atau pilihan berada pada tautan. |
| `updateImage`, `removeImage` | Aktif saat gambar dipilih. |
| `mergeCells`, `splitCell` | Pilih setidaknya dua sel yang membentuk persegi panjang untuk menggabungkannya. Sel yang sudah digabung bisa dipisah. |

Untuk [tombol kustom](/yurich/extensions/extension-object/), berikan `action` dan, bila perlu, `state`. Kedua fungsi menerima editor yang sama. `action` dijalankan setelah fokus kembali ke editor.

`state` dapat mengembalikan `disabled` untuk menonaktifkan tombol dan `pressed` untuk mengatur `aria-pressed`. Hilangkan `pressed` untuk tindakan sekali jalan. Untuk mengatur fokus sendiri, panggil `editor.execute()` di penangan peristiwa Anda.

{{example:use-toolbar-button}}

{{member:use-can-undo}}

Memantau apakah suntingan dapat diurungkan.

{{example:use-can-undo}}

{{member:use-can-redo}}

Memantau apakah suntingan dapat diulangi.

{{example:use-can-redo}}

[Hubungkan status React](/yurich/features/react-state/)
