# Pelengkapan otomatis {#suggestion}

`yurich/suggestion` (v0.6+) · [Panduan](/yurich/features/suggestion/) · Gunakan satu `SuggestionList` atau `useSuggestion(editor)` per editor.

{{member:mention}}

Daftarkan `Mention` untuk menyisipkan langsung. Berikan `items` ke `configure` untuk mencari dengan `@`.

| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `string \| number` | String yang tidak hanya berisi spasi atau angka berhingga. |
| `label` | `string` | Nama tanpa awalan `@`. |

{{example:mention}}

{{member:insert-mention}}

Sisipkan nama di posisi kursor. Periksa ID yang ditempel dan izin di server. HTML dan JSON menyimpan ID sebagai string. Markdown hanya menyimpan nama yang tampil.

{{example:insert-mention}}

{{member:suggestion-items}}

Pencarian dalam array mencocokkan bagian `label` tanpa membedakan huruf besar dan kecil. Fungsi menerima kueri tanpa pemicu dan mengembalikan hasil yang akan ditampilkan. Teruskan `signal` ke `fetch` untuk membatalkan permintaan lama.

{{example:suggestion-items}}

{{member:slash-commands}}

Di awal baris, `/` menampilkan perintah yang tersedia. Berikan array dan daftarkan ekstensi untuk tiap perintah.

{{example:slash-commands}}

{{member:suggestion-options}}

Pemicu tidak boleh kosong atau berisi spasi. Spasi pertama mengakhiri pencarian. Yurich menghapus pemicu dan kueri sebelum memanggil `onSelect`.

{{example:custom-trigger}}

{{member:suggestion-list}}

Tombol hanya muncul jika ada hasil. Nilai awal `ariaLabel` adalah pemicu.

| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `editor` | `EditorInstance` | `useEditor()` |
| `className?` | `string` | CSS |
| `ariaLabel?` | `string` | `aria-label` |

{{member:use-suggestion}}

Mengembalikan `null` saat ditutup. Teruskan properti berikut agar fokus dan navigasi keyboard tetap berfungsi.

| Hasil | Tipe | Keterangan |
| --- | --- | --- |
| `trigger`, `query` | `string` | `@John` → `@`, `John` |
| `items` | `readonly SuggestionItem[]` | Hasil saat ini |
| `activeIndex` | `number` | Indeks aktif mulai dari 0 |
| `loading` | `boolean` | Menunggu hasil |
| `error?` | `unknown` | Kesalahan pencarian |
| `select` | `(index: number) => void` | Memilih hasil |
| `close` | `() => void` | Tutup tanpa menghapus teks |
| `listProps` | `object` | `role="listbox"`, `id`, `aria-busy` |
| `getItemProps` | `(index: number) => object` | `role="option"`, `id`, `tabIndex`, `aria-selected`, `onMouseDown`, `onClick` |

{{example:use-suggestion}}

[Pelengkapan otomatis](/yurich/features/suggestion/) · [getSelectionRect()](/yurich/api/selection/#get-selection-rect)
