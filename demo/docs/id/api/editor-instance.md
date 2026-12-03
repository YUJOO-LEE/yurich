# Baca, ganti, dan urungkan {#editor-instance}

{{example:api-document}}

`getHTML()` memberikan HTML, sedangkan `getJSON()` memberikan pohon dokumen. `setHTML` mengganti seluruh dokumen dan menambah satu langkah urung secara default. `{ history: false }` menghapus riwayat. Panggilan sebelum pemasangan pertama mengatur isi awal.

`history` mengelola urung dan ulang. `subscribe` mengamati isi, pilihan, dan riwayat lalu memberikan fungsi untuk berhenti berlangganan. `el` bernilai `null` sebelum pemasangan pertama.

[Kirim atau pulihkan HTML](/yurich/#save-and-restore-html) · [Pengeditan dan riwayat](/yurich/features/history/)
