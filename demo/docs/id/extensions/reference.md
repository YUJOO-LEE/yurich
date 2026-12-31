# Referensi ekstensi {#reference}

Gunakan bidang ini untuk mendefinisikan objek `Extension`. Lihat contoh validasi atribut dan perintah kustom di [Mendefinisikan ekstensi](/yurich/extensions/extension-object/).

| Bidang | Kegunaan |
| --- | --- |
| `name` | Nama ekstensi yang unik |
| `marks` | Tag sebaris, tipe JSON, alias, dan aturan atribut |
| `blocks` | Tag blok, tipe JSON, alias, dan atribut JSON tetap |
| `blockStyles` | Properti dan nilai CSS yang diizinkan pada blok |
| `commands` | Memetakan nama ke fungsi yang menerima editor dan nilai |
| `keyboardShortcuts` | Memetakan kombinasi tombol ke perintah |
| `isActive` | Menunjukkan format aktif. Saat Anda menghubungkan tombol alih kustom dengan nama perintah, `useToolbarButton` memakai nilai ini untuk `aria-pressed`. |

Aturan atribut mengembalikan nilai yang disimpan atau `null`. Gunakan metode pengeditan publik seperti `setMark`, `setBlock`, dan `setBlockStyle`. Jika perlu mengubah DOM secara langsung, jalankan melalui [`editor.change(edit)`](/yurich/api/content/#change) agar edit dinormalisasi dan tercatat dalam riwayat. Lihat [API ekstensi](/yurich/api/commands-and-state/) untuk metode lengkap.

[mark(), block(), Extension](/yurich/api/extensions/)
