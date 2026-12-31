# Fitur {#features}

Paragraf dan pemisah baris tersedia secara bawaan. Daftarkan ekstensi untuk format seperti cetak tebal, daftar, atau tautan. Aturan yang sama berlaku saat memuat, menempel, atau mengekspor konten.

## Format sebaris {#inline-formatting}

| Ekstensi | Perintah | Pintasan |
| --- | --- | --- |
| [`Bold`](/yurich/features/bold/) | `toggleBold` | `Mod+B` |
| [`Italic`](/yurich/features/italic/) | `toggleItalic` | `Mod+I` |
| [`Underline`](/yurich/features/underline/) | `toggleUnderline` | `Mod+U` |
| [`Strikethrough`](/yurich/features/strikethrough/) | `toggleStrikethrough` | `Mod+Shift+S` |
| [`Code`](/yurich/features/code/) | `toggleCode` | |
| [`Link`](/yurich/features/link/) | `setLink`, `removeLink` | |
| [`Image`](/yurich/features/image/) | `pickImage`, `insertImage`, `uploadImage`, `updateImage`, `removeImage` | |

`Mod` adalah Command di macOS atau Control di Windows dan Linux. Format sebaris berlaku pada teks yang dipilih atau teks yang diketik setelah format diaktifkan di posisi kursor. Jika hanya sebagian teks yang sudah diformat, perintah menerapkan format ke seluruh pilihan.

Kirim `{ href: 'https://example.com' }` ke `editor.execute('setLink', value)`. Tautan diterapkan ke pilihan atau disisipkan sebagai teks URL jika hanya ada kursor. `removeLink` menghapus tautan dari pilihan atau dari posisi kursor. Awalan URL yang didukung adalah `http://`, `https://`, dan `mailto:`.

## Blok dan daftar {#blocks-and-lists}

| Ekstensi | Perintah | Hasil |
| --- | --- | --- |
| [`Heading`](/yurich/features/heading/) | `setHeading` dengan angka 1 sampai 6, `removeHeading` | Judul atau paragraf |
| [`OrderedList`](/yurich/features/ordered-list/) | `toggleOrderedList` | Daftar bernomor |
| [`UnorderedList`](/yurich/features/unordered-list/) | `toggleUnorderedList` | Daftar berpoin |
| [`Blockquote`](/yurich/features/blockquote/) | `toggleBlockquote` | Kutipan |
| [`TaskList`](/yurich/features/task-list/) | `toggleTaskList`, `toggleTaskChecked` | Daftar tugas |
| [`Table`](/yurich/features/table/) | `insertTable`, `mergeCells`, `splitCell` | Tabel |
| [`CodeHighlight`](/yurich/features/code-highlight/) | `toggleCodeBlock`, `setCodeLanguage` | Pewarnaan sintaks |
| [`CodeBlock`](/yurich/features/code-block/) | `toggleCodeBlock` | Blok berformat tetap |

Perintah blok berlaku pada blok yang dipilih. Perintah daftar mengubah item terpilih dan membagi daftar jika perlu. Mengubah item yang hanya berisi teks menjadi judul, kutipan, atau blok kode akan mengeluarkannya dari daftar. Jika item berisi paragraf, subdaftar, atau tabel, item tetap dalam daftar dan hanya blok teks yang dipilih yang berubah.

## Perataan teks {#text-alignment}

Aktifkan [`TextAlign`](/yurich/features/text-align/), lalu jalankan `alignLeft`, `alignCenter`, `alignRight`, atau `alignJustify`. Perataan tersimpan sebagai `text-align` di HTML dan `attrs.textAlign` di JSON.

## Penyuntingan dan riwayat {#editing-and-history}

[Urungkan dan ulangi](/yurich/features/history/), [Tempel dan skema](/yurich/features/clipboard/), [Komposisi IME](/yurich/features/ime/), [Pelengkapan otomatis](/yurich/features/suggestion/)

- Editor menggunakan input browser dan menjeda normalisasi saat komposisi IME berlangsung.
- HTML yang ditempel disaring berdasarkan skema aktif. Teks polos tetap berupa teks. Daftarkan `Image` untuk menempelkan atau menyeret berkas gambar ke editor.
- Gunakan `editor.history.undo()` dan `editor.history.redo()`, atau `Mod+Z`, `Mod+Shift+Z`, dan `Mod+Y`. Konten dan pilihan dikembalikan bersama.
- `useCanUndo(editor)` dan `useCanRedo(editor)` menyinkronkan keadaan tombol riwayat.

## HTML dan JSON {#html-and-json}

[Ekspor HTML dan JSON](/yurich/features/html-and-json/)

- Baca HTML dengan `editor.getHTML()` atau `onChange`. Muat dengan `initialValue` atau `editor.setHTML(html)`.
- `editor.getJSON()` dan `onChangeJSON` memberikan keluaran terstruktur. Perlakukan nilai JSON tersebut sebagai data yang tidak diubah langsung. API publik memuat HTML.
- Gunakan `toHTML(element, extensions)` dan `toJSON(element, extensions)` untuk menserialisasi elemen DOM berdasarkan ekstensi yang ditentukan.

Lihat [Menyimpan dan memulihkan HTML](/yurich/#save-and-restore-html) untuk contoh lengkap.

## Integrasi React {#react-integration}

[State reaktif di React](/yurich/features/react-state/) · [useToolbarButton](/yurich/api/use-editor/#use-toolbar-button)

- Buat editor dengan `useEditor`, teruskan ke `EditorProvider`, lalu pasang area penyuntingan melalui `EditorContent`.
- Di dalam provider, ambil editor dengan `useEditorContext` dan hubungkan tombol dengan `useToolbarButton`. Pantau format aktif dengan `useIsActive` atau nilai turunan dengan `useEditorState`.
- Atur gaya melalui `className` dan berikan nama atau deskripsi dengan `ariaLabel` atau `ariaDescribedBy`.

Lihat [Ekstensi kustom](/yurich/extensions/) untuk menambahkan format, blok, atau perintah. Tanda tangan lengkap tersedia di [referensi API](/yurich/api/).
