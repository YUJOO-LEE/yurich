# Gambar {#image}

`yurich/image` · [Panduan](/yurich/features/image/) · Dengan `Image` saja, berkas yang dipilih, ditempel, atau diseret tetap di perangkat. Pratinjau lokal tidak disertakan dalam HTML dan JSON.

{{member:image-configure}}

Daftarkan `Image` untuk pratinjau lokal atau `image` di bawah untuk mengunggah. `src` harus berupa URL HTTP(S) absolut tanpa kredensial.

| Opsi | Tipe | Keterangan |
| --- | --- | --- |
| `resize?` | `boolean` | `true` · Gunakan `Image.configure({ resize: false })` untuk menyembunyikan gagang sudut. Anda tetap dapat mengubah ukuran dengan `updateImage`. |
| `allowSource?` | `(url: URL) => boolean` | Batasi sumber dengan `allowSource`. |
| `upload?` | `(files: File[], signal: AbortSignal) => Promise<(string \| ImageAttributes)[]>` | Kembalikan array URL atau objek sesuai urutan, satu hasil per file meskipun hanya ada satu file. |
| `autoUpload?` | `boolean` | Jika ada `upload`, defaultnya `true`. Pilih `false` untuk mengunggah saat mengirim formulir. |
| `onError?` | `(error: unknown, file: File) => void` | Melaporkan kegagalan per file. |

{{example:image-configure}}

{{member:image-commands}}

| Perintah | Nilai | Keterangan |
| --- | --- | --- |
| `pickImage` | — | Pilih file |
| `uploadImage` | `File \| File[] \| FileList` | Tambahkan file lokal |
| `insertImage` | `ImageAttributes` | Sisipkan dari URL |
| `updateImage` | `ImageUpdate` | Ubah gambar terpilih |
| `removeImage` | — | Hapus gambar terpilih |

Dengan [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button), tombol `updateImage` dan `removeImage` hanya tersedia saat gambar dipilih.

Ukuran berupa bilangan bulat positif dalam piksel. `updateImage` mempertahankan kolom yang tidak diisi. `null` memulihkan ukuran otomatis. `removeImage` hanya menghapus gambar dari dokumen.

{{example:image-commands}}

{{member:upload-pending}}

Dengan `autoUpload: false`, panggil `Image.uploadPending(editor)` saat menyimpan. `upload(files, signal)` menerima semua berkas tersisa dalam satu panggilan. Foto yang dihapus dan gambar yang sudah memiliki URL dilewati. Menunggu unggahan yang sedang berjalan. Jika gagal, pertahankan draf dan coba lagi sebelum menyimpan.

{{example:upload-pending}}

Teruskan `signal` ke `fetch`. Menghapus salinan terakhir sebuah foto membatalkan seluruh permintaan. Foto lain dalam permintaan itu dapat diunggah kembali.

[Image](/yurich/features/image/) · [getHTML()](/yurich/api/editor-instance/#get-html)
