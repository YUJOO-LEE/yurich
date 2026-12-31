# Komponen React {#react-components}

Bagikan instans melalui `EditorProvider` dan tampilkan bidang dengan `EditorContent`.

{{member:editor-provider}}

Berikan hasil `useEditor()` melalui `editor`. Komponen anak dapat mengaksesnya dengan `useEditorContext()`.

{{example:editor-provider}}

{{member:editor-content}}

Pemasangan ulang dengan instans yang sama mempertahankan isi dan riwayat. Daftarkan `Image` untuk menempelkan atau menyeret berkas gambar ke editor.

**`EditorContentProps`**

| Prop | Tipe | Keterangan |
| --- | --- | --- |
| `className?` | `string` | Kelas CSS bidang. |
| `ariaLabel?` | `string` | Nama bidang untuk pembaca layar. |
| `ariaDescribedBy?` | `string` | ID elemen bantuan. |
| `placeholder?` | `string` | Petunjuk CSS saat kosong. |

{{example:editor-content}}

`placeholder` menetapkan `aria-placeholder` pada bidang. Jika tidak ada teks, gambar, tabel, atau tugas, bidang juga memiliki `data-empty`. Tampilkan petunjuk dengan CSS.

```css
.body[data-empty]:not(:focus)::before {
  content: attr(aria-placeholder);
  float: inline-start;
  height: 0;
  pointer-events: none;
  color: #767676;
}
```

[Mulai cepat](/yurich/#quick-start)
