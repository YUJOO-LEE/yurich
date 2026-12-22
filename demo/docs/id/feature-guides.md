# Tebal {#bold}

Tambahkan `Bold` ke `extensions` dan hubungkan tombol ke `toggleBold`.

Pilih “Yurich” lalu klik **{{copy:bold}}**. Keluaran memuat `<strong>Yurich</strong>`. Klik lagi untuk melepas format. Ketik `**Yurich**` untuk menebalkan `Yurich`. Urungkan sekali untuk mengembalikan tanda bintang.

Pintasan `Mod+B` menjalankan perintah yang sama. Letakkan kursor, tekan `Mod+B`, lalu ketik untuk menambah teks tebal. Tekan lagi untuk melanjutkan tanpa format tebal.

# Miring {#italic}

Aktifkan `Italic` untuk menjalankan `toggleItalic` pada pilihan teks.

Pilih “Yurich” dan klik **{{copy:italic}}** untuk menghasilkan `<em>Yurich</em>`.

Letakkan kursor dan tekan `Mod+I` untuk mulai mengetik miring. Tekan lagi untuk melanjutkan tanpa format miring. Tag masukan `<i>` dinormalisasi menjadi `<em>`.

# Garis bawah {#underline}

Aktifkan `Underline` dan hubungkan tombol ke `toggleUnderline`.

Pilih “Yurich” dan klik **{{copy:underline}}**. HTML berisi `<u>Yurich</u>`. Klik lagi untuk melepas garis bawah.

Aktifkan format di posisi kursor untuk menerapkannya pada teks yang Anda ketik berikutnya. Gunakan `Mod+U` sebagai pintasan. Untuk teks yang membuka URL, gunakan `Link`.

# Coretan {#strikethrough}

Aktifkan `Strikethrough` dan panggil `toggleStrikethrough`.

Pilih “Yurich” dan klik **{{copy:strike}}**. Keluaran memuat `<s>Yurich</s>` dan teksnya tetap ada.

Aktifkan format di posisi kursor untuk menerapkannya pada teks yang Anda ketik berikutnya. Pintasannya `Mod+Shift+S`. Tag `<del>` dari HTML masukan menjadi `<s>`.

# Kode sebaris {#code}

Aktifkan `Code` dan beri tombol perintah `toggleCode` untuk potongan singkat di paragraf.

Pilih “fetch()” dan klik **{{copy:inlineCode}}**. Keluaran memuat `<code>fetch()</code>`.

Aktifkan format di posisi kursor untuk menerapkannya pada teks yang Anda ketik berikutnya. Untuk beberapa baris, gunakan [blok kode](/yurich/id/features/code-block/).

# Tautan {#link}

Aktifkan `Link`, lalu panggil `editor.execute('setLink', { href })`. Contoh mempertahankan pilihan saat meminta URL.

Pilih “{{copy:demoLink}}”, klik **{{copy:addLink}}**, dan masukkan `https://example.com`. Dari dalam tautan, klik **{{copy:removeLink}}** untuk menghapusnya.

Gunakan `http://`, `https://`, atau `mailto:`. Tanpa pilihan, URL menjadi teks tautan. Dengan `Link`, tekan Spasi atau Enter setelah URL atau tempel URL untuk membuat tautan. Tempel URL pada teks yang dipilih untuk menautkannya.

# Judul {#heading}

Aktifkan `Heading` dan kirim angka 1 sampai 6 sebagai nilai `setHeading`.

Pada “{{copy:headingSample}}”, klik **{{copy:headingTwo}}**. Keluaran memuat `{{copy:headingResult}}`. Klik **{{copy:paragraph}}** untuk mengembalikan paragraf. Ketik `#` atau `##` di awal paragraf lalu tekan Spasi untuk membuat judul tingkat 1 atau 2.

Perintah berlaku pada blok terpilih. Item yang diubah menjadi judul keluar dari daftar.

# Daftar bernomor {#ordered-list}

Aktifkan `OrderedList` dan panggil `toggleOrderedList` untuk langkah berurutan.

Pilih dua paragraf dan klik **{{copy:ordered}}**. Hasilnya `<ol>` dengan dua `<li>`. Ketik `1.` di awal paragraf lalu tekan Spasi untuk memulai daftar bernomor.

Kursor di dalam item menargetkan item itu. Melepas format item di tengah dapat membagi daftar.

# Daftar berpoin {#unordered-list}

Aktifkan `UnorderedList` dan gunakan `toggleUnorderedList`.

Pilih “{{copy:unorderedFirst}}” dan “{{copy:unorderedSecond}}”, lalu klik **{{copy:unordered}}**. HTML berisi `<ul>` dengan dua `<li>`. Ketik `-` di awal paragraf lalu tekan Spasi untuk memulai daftar berpoin.

Aktifkan `OrderedList` juga untuk mengubah jenis daftar dari item yang dipilih.

# Blok kutipan {#blockquote}

Aktifkan `Blockquote` dan jalankan `toggleBlockquote` untuk mengubah blok.

Klik **{{copy:quote}}** pada paragraf contoh untuk mendapatkan `{{copy:quoteResult}}`. Ketik `>` di awal paragraf lalu tekan Spasi untuk membuat blok kutipan.

Atur gaya kutipan di aplikasi. Mengubah item menjadi kutipan mengeluarkannya dari daftar.

# Blok kode {#code-block}

Aktifkan `CodeBlock` dan gunakan `toggleCodeBlock` untuk membuat `<pre>`.

Klik **{{copy:codeBlock}}** pada contoh. Hasilnya `{{copy:codeBlockResult}}`.

Jeda baris tetap ada saat menempel teks polos di blok. Tambahkan penyorotan sintaks melalui aplikasi.

# Perataan teks {#text-align}

Aktifkan `TextAlign` dan hubungkan perintah rata kiri, tengah, kanan, dan kiri-kanan.

Klik **{{copy:center}}** di paragraf. HTML berisi `style="text-align: center"`, dan `attrs.textAlign` bernilai `"center"`.

Seluruh blok terpilih dapat diratakan. Aktifkan `TextAlign` saat memuat kembali HTML yang disimpan.

# Urungkan dan ulangi {#history}

Riwayat sudah tersedia. Gunakan `useCanUndo` dan `useCanRedo` untuk menyinkronkan tombol.

Ubah teks dan klik **{{copy:undo}}**, lalu **{{copy:redo}}**. Riwayat juga memulihkan pilihan.

Nilai bawaan `historyLimit` adalah 100. `setHTML(html, { history: false })` memulai riwayat baru.

# Tempel dan skema {#clipboard}

Daftarkan ekstensi untuk format yang perlu dipertahankan. HTML yang ditempel mengikuti skema aktif.

Salin contoh di bawah, lalu tempel ke editor. Teks tebal dan tautan dipertahankan. Teks miring kehilangan formatnya.
<div class="clipboard-sample"><p data-clipboard-sample><strong>Teks tebal</strong> · <em>Teks miring</em> · <a href="https://example.com/">Tautan</a></p></div>

`Heading`, `Code`, dan `Link` aktif. Salin dari judul bagian ini sampai tautan fitur di bawah, lalu tempel untuk mempertahankan ketiga format tersebut. Teks polos tidak diproses sebagai HTML, dan peletakan melalui seret-lepas dinonaktifkan. Tambahkan `Italic` untuk mempertahankan miring.

# Komposisi IME {#ime}

Gunakan input native browser dan pantau HTML melalui `onChange`.

Ketik “한글” dengan IME Korea dan selesaikan komposisinya. Periksa pratinjau. Normalisasi dijeda selama komposisi.

Pisahkan pratinjau dari editor. Memanggil `setHTML` di setiap perubahan akan mengganti dokumen.

# Ekspor HTML dan JSON {#html-and-json}

Simpan HTML dengan `getHTML()`. Gunakan `getJSON()` untuk keluaran terstruktur.

Klik **{{copy:export}}**. Callback menerima HTML dan mark `bold` pada keluaran JSON.

Jangan ubah JSON langsung. Muat ulang dari [HTML yang disimpan](/yurich/id/#save-and-restore-html).

# State reaktif di React {#react-state}

Gunakan `useEditorState` untuk memantau nilai yang dihitung dari editor.

Panjang awal “{{copy:stateSample}}” adalah {{copy:stateLength}}. Tekan Enter di akhir teks untuk menambah panjangnya satu unit. `getCharacterCount()` dan `maxLength` memakai hitungan yang sama. `👍🏽`, `👨‍👩‍👧‍👦`, dan baris baru masing-masing dihitung satu karakter.

Kembalikan nilai primitif untuk indikator sederhana. Gunakan `useIsActive` atau hook riwayat untuk status khusus.
