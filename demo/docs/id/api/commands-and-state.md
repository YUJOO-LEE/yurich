# Pemformatan {#commands-and-state}

Jalankan perintah ekstensi dan periksa format pada seleksi.

{{member:execute}}

Menjalankan perintah berdasarkan nama. Nama yang tidak dikenal memicu galat. Contoh ini memerlukan `Bold` dan `Heading`.

| Parameter | Tipe | Keterangan |
| --- | --- | --- |
| `command` | `string` | Nama perintah. |
| `value?` | `unknown` | Nilai untuk perintah. |

{{example:execute}}

[`Mention`](/yurich/api/suggestion/#insert-mention) (`yurich/suggestion` v0.6+) · `editor.execute('insertMention', { id: '42', label: '{{copy:person}}' })` → `@{{copy:person}}`

{{member:clear-formatting}}

Menghapus format sebaris dan tautan pada pilihan tanpa mengubah teks dan struktur blok. Perintah terdaftar dengan nama yang sama diutamakan.

{{example:clear-formatting}}

{{member:is-active}}

Memeriksa apakah perintah atau ekstensi aktif. Gunakan [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) untuk menghubungkan tombol React. Gunakan [`useIsActive`](/yurich/api/use-editor/#use-is-active) jika hanya ingin memantau status aktif.

{{example:is-active}}

{{member:toggle-mark}}

Menghapus tanda bila seluruh seleksi memilikinya, atau menerapkannya jika belum. Pada kursor, mengubah format ketikan berikutnya.

{{example:toggle-mark}}

{{member:set-mark}}

Memvalidasi atribut lalu menerapkan atau memperbarui tanda. Pada kursor, menyisipkan `text` dengan tanda tersebut.

{{example:set-mark}}

{{member:remove-mark}}

Menghapus tanda dari seleksi atau seluruh tanda yang melingkupi kursor.

{{example:remove-mark}}

{{member:is-mark-active}}

Memeriksa tanda pada seluruh seleksi atau posisi pengetikan.

{{example:is-mark-active}}

{{member:set-block}}

Mengubah blok pilihan menjadi tag terdaftar. Gunakan `p` untuk paragraf.

{{example:set-block}}

{{member:toggle-block}}

Mengembalikan semua blok ke paragraf bila semuanya cocok. Jika tidak, menerapkan tag.

{{example:toggle-block}}

{{member:is-block-active}}

Memeriksa apakah semua blok pilihan cocok dengan tag tersebut.

{{example:is-block-active}}

{{member:toggle-list}}

Mengaktifkan atau menonaktifkan daftar bernomor (`ol`) atau berpoin (`ul`). Jika Anda memilih item induk beserta subitemnya lalu mengubah jenis daftar, hanya item induk yang berubah. Jenis dan indentasi subdaftar tetap sama.

[`TaskList`](/yurich/api/task-list/) · `editor.toggleList('task')` · `editor.isListActive('task')`

{{example:toggle-list}}

{{member:is-list-active}}

Memeriksa apakah semua blok pilihan merupakan butir daftar dengan tipe tersebut. Jika induk dan anak dipilih bersama, hanya jenis daftar induk yang diperiksa.

{{example:is-list-active}}

{{member:set-block-style}}

Menerapkan properti dan nilai yang diizinkan `blockStyles`.

{{example:set-block-style}}

{{member:get-block-style}}

Membaca gaya inline blok pertama yang dipilih, atau `null` jika tidak ada.

{{example:get-block-style}}

[Hubungkan status React](/yurich/features/react-state/)

[useToolbarButton](/yurich/api/use-editor/#use-toolbar-button) · [useEditorState](/yurich/api/use-editor/#use-editor-state) · [useIsActive](/yurich/api/use-editor/#use-is-active)
