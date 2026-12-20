# Peristiwa {#events}

Terima perubahan sebagai HTML atau JSON, atau ikuti juga perubahan seleksi dan riwayat.

{{member:on-change}}

Berikan ke `useEditor` untuk menerima HTML paling banyak sekali per bingkai. Dengan `history: false`, HTML yang sama pun bisa memicu panggilan.

{{example:on-change}}

{{member:on-change-json}}

Menerima JSON paling banyak sekali per bingkai. Blok teratas ada di `doc.content`.

{{example:on-change-json}}

{{member:subscribe}}

Memantau isi, seleksi, mode penyuntingan, dan riwayat. Panggil fungsi hasil untuk berhenti memantau.

{{example:subscribe}}

{{member:revision}}

Bertambah pada setiap pemberitahuan, termasuk ketika hanya seleksi yang berubah.

{{example:revision}}
