# Tebal {#bold}

Tambahkan `Bold` ke `extensions` dan hubungkan tombol dengan `useToolbarButton(editor, 'toggleBold')`. Hook mempertahankan pilihan dan memperbarui status tombol.

1. Pilih “Yurich” lalu klik **{{copy:bold}}**. Keluaran memuat `<strong>Yurich</strong>`.
2. Klik lagi untuk melepas format.

| Situasi | Perilaku |
| --- | --- |
| Pintasan | Letakkan kursor, tekan `Mod+B`, lalu ketik untuk menambah teks tebal. Tekan lagi untuk melanjutkan tanpa format tebal. |
| Format otomatis | Ketik `**Yurich**` untuk menebalkan `Yurich`. Urungkan sekali untuk mengembalikan tanda bintang. |

# Miring {#italic}

Aktifkan `Italic` dan hubungkan tombol dengan `useToolbarButton(editor, 'toggleItalic')`.

1. Pilih “Yurich” dan klik **{{copy:italic}}** untuk menghasilkan `<em>Yurich</em>`.
2. Klik tombol yang sama lagi untuk menghapus format.

| Situasi | Perilaku |
| --- | --- |
| Pintasan | Letakkan kursor dan tekan `Mod+I` untuk mulai mengetik miring. Tekan lagi untuk melanjutkan tanpa format miring. |
| HTML | Tag masukan `<i>` dinormalisasi menjadi `<em>`. |

# Garis bawah {#underline}

Aktifkan `Underline` dan hubungkan tombol ke `toggleUnderline`.

1. Pilih “Yurich” dan klik **{{copy:underline}}**. HTML berisi `<u>Yurich</u>`.
2. Klik lagi untuk melepas garis bawah.

| Situasi | Perilaku |
| --- | --- |
| Di posisi kursor | Aktifkan format di posisi kursor untuk menerapkannya pada teks yang Anda ketik berikutnya. |
| Pintasan | Gunakan `Mod+U` sebagai pintasan. |
| `Link` | Untuk teks yang membuka URL, gunakan `Link`. |

# Coretan {#strikethrough}

Aktifkan `Strikethrough` dan panggil `toggleStrikethrough`.

1. Pilih “Yurich” dan klik **{{copy:strike}}**. Keluaran memuat `<s>Yurich</s>` dan teksnya tetap ada.
2. Klik tombol yang sama lagi untuk menghapus format.

| Situasi | Perilaku |
| --- | --- |
| Di posisi kursor | Aktifkan format di posisi kursor untuk menerapkannya pada teks yang Anda ketik berikutnya. |
| Pintasan | Pintasannya `Mod+Shift+S`. |
| HTML | Tag `<del>` dari HTML masukan menjadi `<s>`. |

# Kode sebaris {#code}

Aktifkan `Code` dan beri tombol perintah `toggleCode` untuk potongan singkat di paragraf.

1. Pilih “fetch()” dan klik **{{copy:inlineCode}}**. Keluaran memuat `<code>fetch()</code>`.
2. Klik tombol yang sama lagi untuk menghapus format.

| Situasi | Perilaku |
| --- | --- |
| Di posisi kursor | Aktifkan format di posisi kursor untuk menerapkannya pada teks yang Anda ketik berikutnya. |
| Beberapa baris | Untuk beberapa baris, gunakan [blok kode](/yurich/id/features/code-block/). |

# Tautan {#link}

Aktifkan `Link`, lalu panggil `editor.execute('setLink', { href })`. Contoh mempertahankan pilihan saat meminta URL.

1. Pilih “{{copy:demoLink}}”, klik **{{copy:addLink}}**, dan masukkan `https://example.com`.
2. Dari dalam tautan, klik **{{copy:removeLink}}** untuk menghapusnya.

| Situasi | Perilaku |
| --- | --- |
| URL | Gunakan `http://`, `https://`, atau `mailto:`. |
| Tanpa pilihan | Tanpa pilihan, URL menjadi teks tautan. |
| Tautan otomatis | Dengan `Link`, tekan Spasi atau Enter setelah URL atau tempel URL untuk membuat tautan. |
| Tempel pada pilihan | Tempel URL pada teks yang dipilih untuk menautkannya. |

# Gambar {#image}

Daftarkan `Image` dari `yurich/image` lalu hubungkan tombol pemilih berkas dengan `useToolbarButton(editor, 'pickImage')`. Foto muncul di posisi awal kursor. Jika sudah ada URL, berikan URL dan teks alternatif ke `insertImage`.

1. Letakkan kursor sebelum “Yurich” dan klik **{{copy:insertImage}}**.
2. Pilih logo lalu seret salah satu sudutnya dengan mouse atau jari untuk mengubah ukuran tanpa mengubah rasio aspek.
3. Klik **{{copy:resizeImage}}** untuk mengatur lebarnya menjadi 48 piksel. Klik **{{copy:removeImage}}** untuk menghapus logo.
4. Klik **{{copy:chooseImages}}**, tempel tangkapan layar, atau seret foto ke editor. Pratinjau hanya muncul di editor.

| Situasi | Perilaku |
| --- | --- |
| Pratinjau lokal | Dengan `Image` saja, berkas yang dipilih, ditempel, atau diseret tetap di perangkat. Pratinjau lokal tidak disertakan dalam HTML dan JSON. |
| Pemilih sendiri | Teruskan `FileList` langsung ke `editor.execute('uploadImage', input.files)`. Anda juga bisa memberikan `File` atau `File[]`. |
| Unggah langsung | Dengan `Image.configure({ upload })`, setiap kali Anda memilih, menempel, atau menyeret gambar, semua berkas diteruskan ke `upload(files, signal)` dalam satu panggilan. Kembalikan array URL sesuai urutan berkas, meski hanya ada satu gambar. |
| Unggah manual | Dengan `autoUpload: false`, panggil `Image.uploadPending(editor)` saat menyimpan. `upload(files, signal)` menerima semua berkas tersisa dalam satu panggilan. Foto yang dihapus dan gambar yang sudah memiliki URL dilewati. |
| Simpan dokumen | Simpan `editor.getHTML()` setelah `await Image.uploadPending(editor)` berhasil. Simpan HTML untuk mempertahankan ukurannya. |
| Batalkan unggahan | Teruskan `signal` ke `fetch`. Menghapus salinan terakhir sebuah foto membatalkan seluruh permintaan. Foto lain dalam permintaan itu dapat diunggah kembali. |
| Sumber yang diizinkan | Batasi sumber dengan `allowSource`. |
| Ukuran gambar | Gunakan `Image.configure({ resize: false })` untuk menyembunyikan gagang sudut. Anda tetap dapat mengubah ukuran dengan `updateImage`. |
| Jumlah karakter | Gambar dan teks alternatif tidak dihitung dalam batas `maxLength`. Karakter dan kata di kedua sisi gambar dihitung secara terpisah. |

# Judul {#heading}

Aktifkan `Heading` dan kirim angka 1 sampai 6 sebagai nilai `setHeading`.

1. Pada “{{copy:headingSample}}”, klik **{{copy:headingTwo}}**. Keluaran memuat `{{copy:headingResult}}`.
2. Klik **{{copy:paragraph}}** untuk mengembalikan paragraf.

| Situasi | Perilaku |
| --- | --- |
| Format otomatis | Ketik `#` atau `##` di awal paragraf lalu tekan Spasi untuk membuat judul tingkat 1 atau 2. |
| Beberapa blok | Perintah berlaku pada blok terpilih. |
| Item daftar | Item yang hanya berisi teks keluar dari daftar saat diubah menjadi judul. Jika item berisi paragraf, subdaftar, atau tabel, item tetap dalam daftar dan hanya blok teks yang dipilih yang berubah. |

# Daftar bernomor {#ordered-list}

Aktifkan `OrderedList` dan panggil `toggleOrderedList` untuk langkah berurutan.

1. Pilih dua paragraf dan klik **{{copy:ordered}}**. Hasilnya `<ol>` dengan dua `<li>`.
2. Pilih kedua item dan klik tombol yang sama lagi untuk mengembalikannya menjadi dua paragraf.

| Situasi | Perilaku |
| --- | --- |
| Format otomatis | Ketik `1.` di awal paragraf lalu tekan Spasi untuk memulai daftar bernomor. |
| Item daftar | Kursor di dalam item menargetkan item itu. |
| Item di tengah | Melepas format item di tengah dapat membagi daftar. |
| Daftar bertingkat | Jika Anda memilih item induk beserta subitemnya lalu mengubah jenis daftar, hanya item induk yang berubah. Jenis dan indentasi subdaftar tetap sama. |

# Daftar berpoin {#unordered-list}

Aktifkan `UnorderedList` dan gunakan `toggleUnorderedList`.

1. Pilih “{{copy:unorderedFirst}}” dan “{{copy:unorderedSecond}}”, lalu klik **{{copy:unordered}}**. HTML berisi `<ul>` dengan dua `<li>`.
2. Pilih kedua item dan klik tombol yang sama lagi untuk mengembalikannya menjadi dua paragraf.

| Situasi | Perilaku |
| --- | --- |
| Format otomatis | Ketik `-` di awal paragraf lalu tekan Spasi untuk memulai daftar berpoin. |
| Ubah jenis daftar | Aktifkan `OrderedList` juga untuk mengubah jenis daftar dari item yang dipilih. |
| Daftar bertingkat | Jika Anda memilih item induk beserta subitemnya lalu mengubah jenis daftar, hanya item induk yang berubah. Jenis dan indentasi subdaftar tetap sama. |

# Daftar tugas {#task-list}

`useEditor({ extensions: [TaskList] })`

1. Centang **{{copy:buy}}**. Hanya tugas pertama yang ditandai selesai.
2. Tekan Enter di akhir **{{copy:wash}}**. Tugas baru muncul tanpa centang.
3. Tekan Enter lagi pada item kosong untuk kembali ke paragraf.

| Tindakan | Hasil |
| --- | --- |
| Keyboard | `Mod+Enter` Ubah status tugas saat ini dengan perintah, keyboard, atau kotak centang. |
| `[ ]` / `[x]` | Ketik `[ ]` atau `[x]` lalu spasi di awal baris untuk membuat tugas yang belum atau sudah selesai. |
| Markdown | `- [ ] {{copy:buy}}` → `- [x] {{copy:buy}}` |
| Tugas bernomor | Cukup daftarkan `TaskList` untuk mempertahankan nomor dan tanda centang pada `1. [x] {{copy:buy}}`. |

# Tabel {#table}

Daftarkan `Table` dan hubungkan tombol gabung dengan `useToolbarButton(editor, 'mergeCells')`. Tombol tersedia ketika setidaknya dua sel yang dipilih membentuk persegi panjang.

1. Seret dari **{{copy:apple}}** hingga **{{copy:grapes}}** untuk memilih kedua sel. Klik **{{copy:mergeCells}}**. Kedua nama muncul pada baris terpisah dalam satu sel.
2. Klik **{{copy:splitCell}}**. Baris itu kembali berisi dua sel.
3. Klik **{{copy:addRow}}** lalu **{{copy:addColumn}}**. Tabel kini memiliki tiga baris dan tiga kolom.

| Tindakan | Hasil |
| --- | --- |
| Keyboard | Tab maju satu sel dan Shift+Tab mundur. Tab di sel terakhir menambah baris. |
| Hapus sebagian | Jika Anda menyeret untuk memilih sebagian tabel dan teks dalam paragraf di luar tabel, penghapusan hanya menghapus teks yang dipilih. Sel tetap ada. Aturan ini tidak berlaku jika pilihan mencakup seluruh tabel. |
| Simpan | Simpan HTML untuk mempertahankan gabungan sel. Markdown memakai baris pertama sebagai kepala tabel dan menghilangkan informasi penggabungan. |
| HTML | `rowspan` / `colspan` |

# Pewarnaan sintaks {#code-highlight}

Cukup daftarkan `CodeHighlight` untuk menyorot sintaks. Ekstensi ini juga menyediakan [blok kode](/yurich/features/code-block/).

1. Klik **TypeScript**. Paragraf biasa berubah menjadi blok kode TypeScript.
2. Di editor, `const`, `string`, dan `"{{copy:apple}}"` tampil dengan warna berbeda.
3. Klik **{{copy:codeBlock}}**. Teks yang sama kembali menjadi paragraf biasa.

| Tindakan | Hasil |
| --- | --- |
| Pilihan bahasa | `setCodeLanguage` mengubah paragraf yang dipilih menjadi blok kode dan menetapkan bahasanya tanpa mengubah teks. |
| Bahasa | Bahasa default adalah JavaScript. Bahasa yang tidak dikenal tidak diberi warna. |
| HTML | Warna hanya muncul di editor. HTML menyimpan bahasa tanpa tag warna. |
| CSS | Tanpa dukungan CSS Custom Highlight, kode tetap dapat diedit tanpa warna. |

# Blok kutipan {#blockquote}

Aktifkan `Blockquote` dan jalankan `toggleBlockquote` untuk mengubah blok.

1. Klik **{{copy:quote}}** pada paragraf contoh untuk mendapatkan `{{copy:quoteResult}}`.
2. Klik tombol yang sama lagi untuk menghapus format.

| Situasi | Perilaku |
| --- | --- |
| Format otomatis | Ketik `>` di awal paragraf lalu tekan Spasi untuk membuat blok kutipan. |
| Tampilan | Atur gaya kutipan di aplikasi. |
| Item daftar | Item yang hanya berisi teks keluar dari daftar saat diubah menjadi kutipan. Jika item berisi paragraf, subdaftar, atau tabel, item tetap dalam daftar dan hanya blok teks yang dipilih yang berubah. |

# Blok kode {#code-block}

Aktifkan `CodeBlock` dan gunakan `toggleCodeBlock` untuk membuat `<pre>`.

1. Klik **{{copy:codeBlock}}** pada contoh. Hasilnya `{{copy:codeBlockResult}}`.
2. Tempel dua baris teks biasa di dalam blok. Jeda baris tetap ada.

| Situasi | Perilaku |
| --- | --- |
| Penyorotan | Untuk mewarnai kode dan menyimpan bahasanya, cukup daftarkan [`CodeHighlight`](/yurich/features/code-highlight/). |
| Teks biasa | Jeda baris tetap ada saat menempel teks polos di blok. |

# Perataan teks {#text-align}

Aktifkan `TextAlign` dan hubungkan perintah rata kiri, tengah, kanan, dan kiri-kanan.

1. Klik **{{copy:center}}** di paragraf.
2. Klik **{{copy:left}}** untuk meratakan teks ke kiri lagi.

| Situasi | Perilaku |
| --- | --- |
| HTML / JSON | HTML berisi `style="text-align: center"`, dan `attrs.textAlign` bernilai `"center"`. |
| Beberapa blok | Seluruh blok terpilih dapat diratakan. |
| Buka kembali | Aktifkan `TextAlign` saat memuat kembali HTML yang disimpan. |

# Urungkan dan ulangi {#history}

Riwayat sudah tersedia. Gunakan `useCanUndo` dan `useCanRedo` untuk menyinkronkan tombol.

1. Ketik `!` di akhir kalimat.
2. Klik **{{copy:undo}}**. Tanda `!` akan hilang.
3. Klik **{{copy:redo}}** untuk mengembalikannya.

| Situasi | Perilaku |
| --- | --- |
| `Mod+Z` | Riwayat juga memulihkan pilihan. |
| Batas riwayat | Nilai bawaan `historyLimit` adalah 100. Contoh ini menyimpan 50 langkah. |
| Ganti dokumen | `setHTML(html, { history: false })` memulai riwayat baru. |

# Tempel dan skema {#clipboard}

Daftarkan ekstensi untuk format yang perlu dipertahankan. HTML yang ditempel mengikuti skema aktif.

1. Salin contoh di bawah, lalu tempel ke editor.
2. Teks tebal dan tautan dipertahankan. Teks miring kehilangan formatnya.
<div class="clipboard-sample"><p data-clipboard-sample><strong>Teks tebal</strong> · <em>Teks miring</em> · <a href="https://example.com/">Tautan</a></p></div>

| Situasi | Perilaku |
| --- | --- |
| Teks berformat | `Heading`, `Code`, dan `Link` aktif. Salin dari judul bagian ini sampai tautan fitur di bawah, lalu tempel untuk mempertahankan ketiga format tersebut. |
| Teks biasa | Teks polos tidak diproses sebagai HTML. |
| `Italic` | Tambahkan `Italic` untuk mempertahankan miring. |

# Komposisi IME {#ime}

Gunakan input native browser dan pantau HTML melalui `onChange`.

1. Ketik “{{copy:imeSample}}” dengan IME Korea dan selesaikan komposisinya.
2. Pastikan “{{copy:imeSample}}” muncul di editor dan keluaran HTML.

| Situasi | Perilaku |
| --- | --- |
| Saat komposisi | Normalisasi dijeda selama komposisi. |
| Pratinjau | Pisahkan pratinjau dari editor. |
| Saat mengedit | Memanggil `setHTML` di setiap perubahan akan mengganti dokumen. |

# Pelengkapan otomatis {#suggestion}

Daftarkan ekstensi dari `yurich/suggestion` lalu tempatkan satu `SuggestionList` di samping `EditorContent`.

1. Ketik `@` lalu tekan Enter untuk menyisipkan `@{{copy:person}}`. Backspace menghapus seluruh sebutan.
2. Ketik `/` di awal baris kosong dan pilih **{{copy:headingTwo}}**. Teks berikutnya tampil sebagai judul.
3. Setelah spasi, ketik `:` dan pilih 🎉 dengan ↓ dan Enter atau ketuk langsung.

| Situasi | Perilaku |
| --- | --- |
| ↑ ↓ · Esc · IME | Gunakan ↑ dan ↓ untuk berpindah. Esc menutup daftar tanpa menghapus kueri. Pencarian menunggu komposisi IME selesai. |
| Cari nama | Jika memakai array, ketik `@John` untuk menemukan dan memilih `John Smith`. Spasi pertama mengakhiri pencarian. |
| Pencarian di server | Teruskan `signal` dari `items(query, signal)` ke `fetch`. Pencarian tetap berjalan saat komponen dirender ulang. Mengubah kueri atau menutup daftar akan membatalkan permintaan. |
| Daftar khusus | Untuk daftar khusus, ganti `SuggestionList` dengan `useSuggestion(editor)`. Terapkan `listProps` pada daftar dan `getItemProps(i)` pada tiap opsi. |
| Setelah memilih orang | Lokasi ID sebutan pertama dalam dokumen kosong `getJSON().content[0].content[0].marks[0].attrs['data-mention-id']` → `"42"`. Validasi ID yang ditempel dan izin di server. |

# Ekspor HTML dan JSON {#html-and-json}

Simpan HTML dengan `getHTML()`. Gunakan `getJSON()` untuk keluaran terstruktur.

1. Klik **{{copy:export}}**.
2. Callback menerima HTML dan mark `bold` pada keluaran JSON.

| Situasi | Perilaku |
| --- | --- |
| JSON | Jangan ubah JSON langsung. |
| Buka kembali | Muat ulang dari [HTML yang disimpan](/yurich/id/#save-and-restore-html). |

# State reaktif di React {#react-state}

Gunakan `useEditorState` untuk memantau nilai yang dihitung dari editor.

1. Panjang awal “{{copy:stateSample}}” adalah {{copy:stateLength}}.
2. Tekan Enter di akhir teks untuk menambah panjangnya satu unit.

| Situasi | Perilaku |
| --- | --- |
| Jumlah karakter | `getCharacterCount()` dan `maxLength` memakai hitungan yang sama. `👍🏽`, `👨‍👩‍👧‍👦`, dan baris baru masing-masing dihitung satu karakter. |
| Nilai sederhana | Kembalikan nilai primitif untuk indikator sederhana. |
| Tombol bilah alat | Gunakan `useToolbarButton` untuk perintah dan `useCanUndo` serta `useCanRedo` untuk riwayat. |
