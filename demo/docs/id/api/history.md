# Riwayat {#history}

`editor.history` (`EditorHistory`) memulihkan isi dan seleksi sekaligus. Mode hanya baca menonaktifkan urungkan dan ulangi.

{{member:undo}}

Mengurungkan suntingan terakhir. Ketikan berjarak kurang dari 300 milidetik dihitung satu langkah.

{{example:undo}}

{{member:redo}}

Mengulangi suntingan yang diurungkan. Suntingan baru menghapus riwayat pengulangan.

{{example:redo}}

{{member:can-undo}}

Bernilai `true` jika bisa diurungkan. Di React gunakan `useCanUndo`.

{{example:can-undo}}

{{member:can-redo}}

Bernilai `true` jika bisa diulangi. Di React gunakan `useCanRedo`.

{{example:can-redo}}

[Pengeditan dan riwayat](/yurich/features/history/)
