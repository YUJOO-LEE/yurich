# Tampilkan bidang yang dapat diedit {#react-components}

Taruh `EditorContent` di dalam `EditorProvider`. Komponen turunannya memperoleh editor dengan `useEditorContext()`. `className` mengatur kelas CSS, `ariaLabel` menamai bidang, dan `ariaDescribedBy` menerima ID elemen bantuan. Memasang ulang bidang dengan instans yang sama mempertahankan isi dan riwayat. Seret dan lepas dinonaktifkan.

{{example:api-components}}

[Mulai cepat](/yurich/#quick-start)
