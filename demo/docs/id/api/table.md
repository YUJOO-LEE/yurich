# Tabel {#table}

`yurich/table` (v0.7+) · [Panduan](/yurich/features/table/)

`import { Table } from 'yurich/table';`

{{member:insert-table}}

Secara default tabel memiliki dua baris dan dua kolom. Berikan bilangan bulat positif untuk mengubah ukurannya.

Sebelum memanggil `insertTable` secara langsung, letakkan kursor di dalam editor, di luar tabel. Dengan `useToolbarButton(editor, 'insertTable')`, klik pertama pada tombol akan memindahkan fokus ke editor.

{{example:grid}}

{{member:merge-cells}}

Gabungkan area persegi panjang yang dipilih atau tentukan ukuran dari sel saat ini.
Isi dipindahkan per baris mulai dari kiri atas. Setiap sel yang terisi dimulai pada baris baru dengan format dan gambar tetap utuh. Sel kosong tidak menambah baris.

Tanpa ukuran, pilih minimal dua sel. Gunakan `isActive('mergeCells')` untuk memeriksa apakah pilihan dapat digabung dan `isActive('splitCell')` untuk memeriksa apakah sel saat ini dapat dipisah.

Di bilah alat, [`useToolbarButton`](/yurich/api/use-editor/#use-toolbar-button) memeriksa ketersediaan `mergeCells` dan `splitCell` berdasarkan pilihan saat ini.

| Tindakan | Hasil |
| --- | --- |
| `addRowBefore` / `addRowAfter` | Tambahkan baris di atas atau di bawah sel saat ini. |
| `addColumnBefore` / `addColumnAfter` | Tambahkan kolom di kiri atau kanan. |
| `deleteRow` / `deleteColumn` / `deleteTable` | Hapus baris, kolom, atau seluruh tabel. |
| `splitCell` | Pisahkan sel. Isi tetap berada di sel kiri atas. |
| `Tab` / `Shift+Tab` | Tab maju satu sel dan Shift+Tab mundur. Tab di sel terakhir menambah baris. |

| Format | Hasil |
| --- | --- |
| HTML | `rowspan` / `colspan` |
| `<caption>` | `getJSON().content[0]` → `table` → `tableCaption` |
| JSON | `getJSON().content[0]` → `table` → `tableHead` / `tableBody` / `tableFoot` → `tableRow` → `tableHeader` / `tableCell` (`attrs.rowSpan`, `attrs.colSpan`) |
| Markdown | Simpan HTML untuk mempertahankan gabungan sel. Markdown memakai baris pertama sebagai kepala tabel dan menghilangkan informasi penggabungan. |
