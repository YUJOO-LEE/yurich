## Mulai cepat {#quick-start}

Instal Yurich di aplikasi React 18 atau yang lebih baru, lalu render komponen contoh.

```sh
npm install yurich
```

{{example:quick-start}}

Pilih teks dan tekan `Cmd+B` di macOS atau `Ctrl+B` di Windows dan Linux. [Tambahkan tombol tebal](/yurich/features/bold/).

## Mengirim HTML dan memulihkan draf {#save-and-restore-html}

Saat formulir dikirim, baca isi editor dengan `getHTML()`. Untuk melanjutkan draf tersimpan, muat kembali isinya ke editor dengan `setHTML()`.

### Kirim HTML lewat formulir {#submit-html}

Pilih **{{articleSelection}}**, klik **{{articleBold}}**, lalu **{{articleSubmit}}**. Cari `<strong>{{articleSelection}}</strong>` di **{{articleOutput}}** untuk melihat HTML yang diteruskan ke `onSave`.

[Jalankan contoh formulir artikel]({{articleExampleUrl}}) untuk mencoba pemformatan, pengiriman HTML, dan pemulihan draf sekaligus.

{{example:article}}

### Lanjutkan mengedit draf tersimpan {#restore-a-draft}

Ubah draf dan klik **{{draftSave}}**. Periksa isinya di **{{draftSavedHTML}}**, lalu ubah teks lagi. Klik **{{draftRestore}}** untuk kembali ke versi terakhir yang disimpan. Klik **{{draftRemove}}** untuk menghapus salinan tersimpan. Teks yang sedang diedit tetap ada.

{{example:persistence}}

- Baca dokumen dengan `getHTML()` saat menyimpan. Contoh ini menyimpan satu draf di browser. Alur yang sama bisa digunakan dengan API.
- `initialValue` dibaca saat editor dibuat. Gunakan `setHTML` jika draf tersedia setelah komponen terpasang atau ketika berpindah dokumen.
- `{ history: false }` mereset riwayat saat memulihkan. Jika opsi dihilangkan, penggantian dokumen dapat diurungkan.
- Memulihkan HTML yang sama tetap dapat memanggil `onChange`. Pisahkan penyimpanan dan pemuatan, dan hindari menulis kembali ke editor dari callback perubahan.
