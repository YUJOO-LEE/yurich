# Tentang Yurich {#overview}

Yurich adalah editor teks kaya React untuk artikel, komentar, dan formulir. Pilih format, buat bilah alat di aplikasi, lalu simpan isinya sebagai HTML.

## Buat bilah alat untuk layar Anda {#highlights}

Jalankan `npm install yurich` di aplikasi React 18 atau lebih baru. Yurich memakai paket `react` dan `react-dom` yang sudah dipasang di proyek Anda, tanpa menambahkan pustaka runtime lain.

Daftarkan `Bold` dan `Link` untuk komentar dan sambungkan ke tombol Anda. Aplikasi menentukan kontrol dan gaya. [Coba tombol tebal](/yurich/features/bold/)

## Apa yang terjadi pada teks yang diedit? {#core}

### Simpan HTML yang sedang diedit

Browser mengedit HTML di elemen `contentEditable` secara langsung. Yurich membaca pilihan lewat Selection API dan menerapkan format. HTML ini adalah dokumen. Gunakan `getHTML()` saat mengirim formulir. Perintah pemformatan mengubah DOM secara langsung tanpa memanggil `document.execCommand`. [Simpan HTML dari formulir](/yurich/#submit-html)

### Pilih format yang dipertahankan saat menempel

Ekstensi aktif menentukan HTML yang diizinkan. Jika hanya `Bold` aktif, judul yang ditempel berubah menjadi paragraf dan teks tebal tetap tebal. Aturan yang sama berlaku saat memuat draf dan mengekspor HTML tersanitasi. [Tempel teks berformat](/yurich/features/clipboard/)

### Dukung keyboard dan komposisi teks

Editor menyediakan kotak teks multibaris yang aksesibel serta pintasan ekstensi. Beri nama bidang dengan `ariaLabel`. Hook bilah alat mengatur `aria-pressed` pada tombol alih. Yurich menunggu komposisi IME selesai sebelum merapikan blok. [Lihat perilaku IME](/yurich/features/ime/)

## Cara kerja tombol tebal {#architecture}

Daftarkan `Bold` untuk mengaktifkan perintah `toggleBold` dan mengizinkan tag `<strong>`.

1. **Aplikasi React** Toolbar menjalankan `toggleBold`.
2. **Inti Yurich** Perintah membaca pilihan teks lalu menerapkan format tebal.
3. **DOM yang dapat diedit** Teks yang dipilih dibungkus dengan `<strong>`.

| Sebelum | Sesudah |
| --- | --- |
| `<p>Halo Yurich</p>` | `<p>Halo <strong>Yurich</strong></p>` |

Yurich mencatat perubahan dan pilihan teks dalam riwayat. Toolbar dapat memakai `useToolbarButton` untuk mengetahui apakah pilihan teks berformat tebal.

## Contoh penggunaan {#design}

### Formulir artikel

Daftarkan `Bold` dan `Link` untuk isi artikel. Saat formulir dikirim, baca HTML dengan `getHTML()` dan kirim ke API bersama bidang lain. [Coba formulir](/yurich/#submit-html).

### Kotak pemberitahuan di alat penerbitan

Daftarkan blok `aside` dengan `block()` dan hubungkan perintahnya ke tombol toolbar. Kotak pemberitahuan tetap muncul saat dokumen disimpan dan dibuka kembali. [Buat ekstensi kustom](/yurich/extensions/block/).

## Kapan menggunakannya {#fit}

Gunakan Yurich untuk formulir, komentar, dan alat penerbitan dengan antarmuka sendiri. Editor membutuhkan DOM yang sudah dipasang. Aplikasi menangani penyimpanan dan sinkronisasi.

[Referensi API](/yurich/api/)
